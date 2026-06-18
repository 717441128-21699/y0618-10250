export interface Task {
  id: string
  name: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  referenceGenome: string
  aligner: string
  createdAt: string
  updatedAt: string
  progress: number
  sampleName?: string
  readCount?: number
  mappedCount?: number
  mappingRate?: number
  avgCoverage?: number
}

export interface Variant {
  id: string
  chromosome: string
  position: number
  ref: string
  alt: string
  type: 'SNP' | 'Ins' | 'Del'
  gene: string
  impact: 'high' | 'moderate' | 'low' | 'modifier'
  quality: number
  depth: number
  variantFreq: number
  clinvar?: {
    significance: string
    disease?: string
    accession?: string
  }
  gnomad?: {
    af?: number
    af_popmax?: number
    population?: string
  }
  consequence?: string
  exon?: string
  hgvsc?: string
  hgvsp?: string
}

export interface AlignmentStats {
  totalReads: number
  mappedReads: number
  mappingRate: number
  avgQuality: number
  totalBases: number
  q20Bases: number
  q30Bases: number
  q20Rate: number
  q30Rate: number
  avgInsertSize: number
  insertSizeStd: number
}

export interface CoverageData {
  chromosome: string
  position: number
  depth: number
}

export interface QualityDistribution {
  quality: number
  count: number
}

export interface ReferenceGenome {
  id: string
  name: string
  version: string
  size: string
  description: string
}

export interface AlignerTool {
  id: string
  name: string
  type: 'dna' | 'rna'
  description: string
}
