import type {
  Task,
  Variant,
  AlignmentStats,
  ReferenceGenome,
  AlignerTool,
  QualityDistribution,
} from '@/types'

export const referenceGenomes: ReferenceGenome[] = [
  {
    id: 'hg38',
    name: '人类参考基因组',
    version: 'GRCh38/hg38',
    size: '3.2 GB',
    description: '人类基因组参考序列组装版本38，广泛用于人类基因组研究',
  },
  {
    id: 'hg19',
    name: '人类参考基因组',
    version: 'GRCh37/hg19',
    size: '3.1 GB',
    description: '人类基因组参考序列组装版本37，仍在许多研究中使用',
  },
  {
    id: 'mm10',
    name: '小鼠参考基因组',
    version: 'GRCm38/mm10',
    size: '2.8 GB',
    description: '小鼠基因组参考序列组装版本38',
  },
  {
    id: 'ce11',
    name: '秀丽隐杆线虫',
    version: 'WBcel235/ce11',
    size: '100 MB',
    description: '秀丽隐杆线虫基因组参考序列',
  },
]

export const alignerTools: AlignerTool[] = [
  {
    id: 'bwa',
    name: 'BWA-MEM',
    type: 'dna',
    description: 'Burrows-Wheeler Aligner，适用于DNA短序列比对',
  },
  {
    id: 'bwa-mem2',
    name: 'BWA-MEM2',
    type: 'dna',
    description: 'BWA-MEM的优化版本，速度更快',
  },
  {
    id: 'star',
    name: 'STAR',
    type: 'rna',
    description: 'Spliced Transcripts Alignment to a Reference，适用于RNA-seq',
  },
  {
    id: 'hisat2',
    name: 'HISAT2',
    type: 'rna',
    description: '快速且内存高效的RNA-seq比对工具',
  },
]

export const mockTasks: Task[] = [
  {
    id: 'task-001',
    name: '肺癌样本WGS分析',
    status: 'completed',
    referenceGenome: 'hg38',
    aligner: 'bwa',
    createdAt: '2024-01-15 10:30:00',
    updatedAt: '2024-01-15 14:20:00',
    progress: 100,
    sampleName: 'LC-S001',
    readCount: 45000000,
    mappedCount: 43875000,
    mappingRate: 97.5,
    avgCoverage: 32.5,
  },
  {
    id: 'task-002',
    name: '乳腺癌靶向测序',
    status: 'running',
    referenceGenome: 'hg38',
    aligner: 'bwa',
    createdAt: '2024-01-16 09:00:00',
    updatedAt: '2024-01-16 10:45:00',
    progress: 65,
    sampleName: 'BC-T023',
  },
  {
    id: 'task-003',
    name: 'RNA-seq表达分析',
    status: 'pending',
    referenceGenome: 'hg38',
    aligner: 'star',
    createdAt: '2024-01-16 11:00:00',
    updatedAt: '2024-01-16 11:00:00',
    progress: 0,
    sampleName: 'RNA-S045',
  },
  {
    id: 'task-004',
    name: '家系 trio 分析',
    status: 'failed',
    referenceGenome: 'hg19',
    aligner: 'bwa',
    createdAt: '2024-01-14 16:00:00',
    updatedAt: '2024-01-14 18:30:00',
    progress: 45,
    sampleName: 'Trio-F012',
  },
  {
    id: 'task-005',
    name: '全外显子测序分析',
    status: 'completed',
    referenceGenome: 'hg38',
    aligner: 'bwa-mem2',
    createdAt: '2024-01-13 08:00:00',
    updatedAt: '2024-01-13 12:30:00',
    progress: 100,
    sampleName: 'WES-P007',
    readCount: 120000000,
    mappedCount: 117600000,
    mappingRate: 98.0,
    avgCoverage: 156.2,
  },
]

export const mockAlignmentStats: AlignmentStats = {
  totalReads: 45000000,
  mappedReads: 43875000,
  mappingRate: 97.5,
  avgQuality: 36.8,
  totalBases: 6750000000,
  q20Bases: 6345000000,
  q30Bases: 5940000000,
  q20Rate: 94.0,
  q30Rate: 88.0,
  avgInsertSize: 350,
  insertSizeStd: 45,
}

export const generateQualityDistribution = (): QualityDistribution[] => {
  const data: QualityDistribution[] = []
  for (let q = 0; q <= 42; q++) {
    let count = 0
    if (q < 10) {
      count = Math.floor(Math.random() * 100000 + 10000)
    } else if (q < 20) {
      count = Math.floor(Math.random() * 500000 + 200000)
    } else if (q < 30) {
      count = Math.floor(Math.random() * 2000000 + 1000000)
    } else if (q < 38) {
      count = Math.floor(Math.random() * 5000000 + 3000000)
    } else {
      count = Math.floor(Math.random() * 1000000 + 500000)
    }
    data.push({ quality: q, count })
  }
  return data
}

export const generateCoverageData = (
  chromosome: string,
  start: number,
  end: number,
): { position: number; depth: number }[] => {
  const data: { position: number; depth: number }[] = []
  const step = Math.max(1, Math.floor((end - start) / 500))
  for (let pos = start; pos <= end; pos += step) {
    const baseDepth = 30 + Math.sin(pos / 1000) * 10
    const noise = Math.random() * 8 - 4
    const depth = Math.max(0, Math.floor(baseDepth + noise))
    data.push({ position: pos, depth })
  }
  return data
}

const genes = [
  'BRCA1', 'BRCA2', 'TP53', 'EGFR', 'KRAS', 'PIK3CA',
  'MYC', 'PTEN', 'APC', 'RB1', 'BRAF', 'NRAS',
  'ALK', 'ROS1', 'MET', 'ERBB2', 'AKT1', 'CDH1',
]

const consequences = [
  'missense_variant',
  'frameshift_variant',
  'stop_gained',
  'synonymous_variant',
  'splice_acceptor_variant',
  'splice_donor_variant',
  'intron_variant',
  'upstream_gene_variant',
]

const clinvarSignificance = [
  'Pathogenic',
  'Likely pathogenic',
  'Benign',
  'Likely benign',
  'Uncertain significance',
]

const diseases = [
  'Breast cancer',
  'Ovarian cancer',
  'Colorectal cancer',
  'Lung cancer',
  'Melanoma',
  'Hereditary cancer syndrome',
]

export const generateMockVariants = (count: number = 100): Variant[] => {
  const variants: Variant[] = []
  const chromosomes = ['chr1', 'chr2', 'chr3', 'chr7', 'chr10', 'chr13', 'chr17', 'chr19']
  const bases = ['A', 'T', 'G', 'C']

  for (let i = 0; i < count; i++) {
    const chrom = chromosomes[Math.floor(Math.random() * chromosomes.length)]
    const position = Math.floor(Math.random() * 100000000) + 1000000
    const ref = bases[Math.floor(Math.random() * bases.length)]
    const alt = bases[Math.floor(Math.random() * bases.length)]
    const isSNP = Math.random() > 0.3
    const type: Variant['type'] = isSNP ? 'SNP' : Math.random() > 0.5 ? 'Ins' : 'Del'
    const gene = genes[Math.floor(Math.random() * genes.length)]
    const impactRandom = Math.random()
    const impact: Variant['impact'] =
      impactRandom < 0.1 ? 'high'
      : impactRandom < 0.3 ? 'moderate'
      : impactRandom < 0.7 ? 'low'
      : 'modifier'
    const consequence = consequences[Math.floor(Math.random() * consequences.length)]
    const quality = Math.floor(Math.random() * 500 + 50)
    const depth = Math.floor(Math.random() * 100 + 10)
    const variantFreq = Math.random() * 0.5 + 0.1

    const hasClinvar = Math.random() > 0.4
    const hasGnomad = Math.random() > 0.3

    variants.push({
      id: `var-${i + 1}`,
      chromosome: chrom,
      position,
      ref,
      alt: type === 'SNP' ? alt : type === 'Ins' ? ref + bases[Math.floor(Math.random() * 3) + 1] : ref.substring(0, 1),
      type,
      gene,
      impact,
      quality,
      depth,
      variantFreq: parseFloat(variantFreq.toFixed(3)),
      consequence,
      exon: `exon ${Math.floor(Math.random() * 20) + 1}/${Math.floor(Math.random() * 30) + 20}`,
      hgvsc: `c.${Math.floor(Math.random() * 5000) + 1}${ref}>${alt}`,
      hgvsp: `p.${['Arg', 'His', 'Leu', 'Pro', 'Gly'][Math.floor(Math.random() * 5)]}${Math.floor(Math.random() * 1000) + 1}${['Ser', 'Thr', 'Ala', 'Val', 'Phe'][Math.floor(Math.random() * 5)]}`,
      ...(hasClinvar ? {
        clinvar: {
          significance: clinvarSignificance[Math.floor(Math.random() * clinvarSignificance.length)],
          disease: diseases[Math.floor(Math.random() * diseases.length)],
          accession: `VCV${Math.floor(Math.random() * 1000000).toString().padStart(9, '0')}`,
        },
      } : {}),
      ...(hasGnomad ? {
        gnomad: {
          af: parseFloat((Math.random() * 0.5).toFixed(6)),
          af_popmax: parseFloat((Math.random() * 0.8).toFixed(6)),
          population: ['AFR', 'AMR', 'EAS', 'EUR', 'SAS'][Math.floor(Math.random() * 5)],
        },
      } : {}),
    })
  }

  return variants.sort((a, b) => {
    const chrA = parseInt(a.chromosome.replace('chr', ''))
    const chrB = parseInt(b.chromosome.replace('chr', ''))
    if (chrA !== chrB) return chrA - chrB
    return a.position - b.position
  })
}

export const generateSequence = (length: number): string => {
  const bases = ['A', 'T', 'G', 'C']
  let seq = ''
  for (let i = 0; i < length; i++) {
    seq += bases[Math.floor(Math.random() * 4)]
  }
  return seq
}

export interface ReadData {
  id: string
  start: number
  end: number
  strand: '+' | '-'
  quality: number
  isReverse: boolean
}

export const generateReads = (
  start: number,
  end: number,
  count: number = 100,
): ReadData[] => {
  const reads: ReadData[] = []
  const avgLen = 150
  for (let i = 0; i < count; i++) {
    const readStart = start + Math.floor(Math.random() * (end - start - avgLen))
    const readLen = avgLen + Math.floor(Math.random() * 20 - 10)
    reads.push({
      id: `read-${i + 1}`,
      start: readStart,
      end: readStart + readLen,
      strand: Math.random() > 0.5 ? '+' : '-',
      quality: Math.floor(Math.random() * 20 + 20),
      isReverse: Math.random() > 0.5,
    })
  }
  return reads.sort((a, b) => a.start - b.start)
}
