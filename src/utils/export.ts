import * as XLSX from 'xlsx'
import type { Variant } from '@/types'

export const exportVCF = (variants: Variant[], filename: string) => {
  const header = `##fileformat=VCFv4.2
##fileDate=${new Date().toISOString().split('T')[0]}
##source=GeneVariantAnalysisPlatform
##reference=GRCh38/hg38
##INFO=<ID=TYPE,Number=1,Type=String,Description="Variant type">
##INFO=<ID=GENE,Number=1,Type=String,Description="Gene name">
##INFO=<ID=IMPACT,Number=1,Type=String,Description="Impact severity">
##INFO=<ID=CONSEQUENCE,Number=1,Type=String,Description="Variant consequence">
##INFO=<ID=AF,Number=1,Type=Float,Description="Variant allele frequency">
##INFO=<ID=DP,Number=1,Type=Integer,Description="Read depth">
##INFO=<ID=CLNSIG,Number=1,Type=String,Description="ClinVar clinical significance">
##INFO=<ID=CLNDBN,Number=1,Type=String,Description="ClinVar disease name">
##INFO=<ID=GNOMAD_AF,Number=1,Type=Float,Description="gnomAD allele frequency">
##FORMAT=<ID=GT,Number=1,Type=String,Description="Genotype">
#CHROM\tPOS\tID\tREF\tALT\tQUAL\tFILTER\tINFO\tFORMAT\tSAMPLE
`

  const rows = variants
    .map((v) => {
      const infoFields: string[] = []
      infoFields.push(`TYPE=${v.type}`)
      infoFields.push(`GENE=${v.gene}`)
      infoFields.push(`IMPACT=${v.impact}`)
      if (v.consequence) infoFields.push(`CONSEQUENCE=${v.consequence}`)
      infoFields.push(`AF=${v.variantFreq}`)
      infoFields.push(`DP=${v.depth}`)
      if (v.clinvar?.significance)
        infoFields.push(`CLNSIG=${v.clinvar.significance.replace(/ /g, '_')}`)
      if (v.clinvar?.disease)
        infoFields.push(`CLNDBN=${v.clinvar.disease.replace(/ /g, '_')}`)
      if (v.gnomad?.af) infoFields.push(`GNOMAD_AF=${v.gnomad.af}`)

      const info = infoFields.join(';')
      const genotype = v.variantFreq >= 0.8 ? '1/1' : '0/1'

      return `${v.chromosome}\t${v.position}\t${v.id}\t${v.ref}\t${v.alt}\t${v.quality.toFixed(
        1,
      )}\tPASS\t${info}\tGT\t${genotype}`
    })
    .join('\n')

  const vcfContent = header + rows

  const blob = new Blob([vcfContent], { type: 'text/plain;charset=utf-8' })
  downloadBlob(blob, filename.endsWith('.vcf') ? filename : `${filename}.vcf`)
}

export const exportExcel = (variants: Variant[], filename: string) => {
  const data = variants.map((v) => ({
    '变异ID': v.id,
    '染色体': v.chromosome,
    '位置': v.position,
    '参考碱基': v.ref,
    '变异碱基': v.alt,
    '变异类型': v.type,
    '基因': v.gene,
    '影响程度': v.impact,
    '功能后果': v.consequence || '',
    '质量值': v.quality,
    '测序深度': v.depth,
    '变异频率(%)': (v.variantFreq * 100).toFixed(2),
    '外显子': v.exon || '',
    'HGVS_cDNA': v.hgvsc || '',
    'HGVS_蛋白质': v.hgvsp || '',
    'ClinVar_临床意义': v.clinvar?.significance || '',
    'ClinVar_疾病': v.clinvar?.disease || '',
    'ClinVar_Accession': v.clinvar?.accession || '',
    'gnomAD_频率': v.gnomad?.af || '',
    'gnomAD_最大频率': v.gnomad?.af_popmax || '',
    'gnomAD_人群': v.gnomad?.population || '',
  }))

  const worksheet = XLSX.utils.json_to_sheet(data)

  worksheet['!cols'] = [
    { wch: 12 },
    { wch: 8 },
    { wch: 12 },
    { wch: 10 },
    { wch: 10 },
    { wch: 10 },
    { wch: 10 },
    { wch: 10 },
    { wch: 20 },
    { wch: 8 },
    { wch: 10 },
    { wch: 12 },
    { wch: 12 },
    { wch: 18 },
    { wch: 18 },
    { wch: 16 },
    { wch: 16 },
    { wch: 18 },
    { wch: 14 },
    { wch: 14 },
    { wch: 12 },
  ]

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '变异列表')

  const summaryData = [
    { '统计项': '总变异数', '数量': variants.length },
    { '统计项': 'SNP数量', '数量': variants.filter((v) => v.type === 'SNP').length },
    { '统计项': 'Insertion数量', '数量': variants.filter((v) => v.type === 'Ins').length },
    { '统计项': 'Deletion数量', '数量': variants.filter((v) => v.type === 'Del').length },
    { '统计项': '高影响变异', '数量': variants.filter((v) => v.impact === 'high').length },
    { '统计项': '中影响变异', '数量': variants.filter((v) => v.impact === 'moderate').length },
    { '统计项': '低影响变异', '数量': variants.filter((v) => v.impact === 'low').length },
    { '统计项': '有ClinVar注释', '数量': variants.filter((v) => v.clinvar).length },
    { '统计项': '有gnomAD注释', '数量': variants.filter((v) => v.gnomad).length },
  ]

  const summarySheet = XLSX.utils.json_to_sheet(summaryData)
  summarySheet['!cols'] = [{ wch: 20 }, { wch: 10 }]
  XLSX.utils.book_append_sheet(workbook, summarySheet, '统计摘要')

  XLSX.writeFile(
    workbook,
    filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`,
  )
}

const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
