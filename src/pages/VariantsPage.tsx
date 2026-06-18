import { useEffect, useState, useMemo } from 'react'
import {
  Card,
  Typography,
  Table,
  Tag,
  Button,
  Space,
  Input,
  Select,
  Slider,
  Drawer,
  Descriptions,
  Badge,
  Tooltip,
  Popover,
  Breadcrumb,
  Statistic,
  Row,
  Col,
  Divider,
  message,
} from 'antd'
import {
  TableOutlined,
  ArrowLeftOutlined,
  SearchOutlined,
  FilterOutlined,
  ExportOutlined,
  EyeOutlined,
  EnvironmentOutlined,
  ExperimentOutlined,
  InfoCircleOutlined,
  DownloadOutlined,
} from '@ant-design/icons'
import { useNavigate, useParams } from 'react-router-dom'
import { useAppStore } from '@/store/appStore'
import type { Variant } from '@/types'
import { exportVCF, exportExcel } from '@/utils/export'

const { Title, Text, Paragraph } = Typography
const { Option } = Select

const impactColors: Record<Variant['impact'], string> = {
  high: 'red',
  moderate: 'orange',
  low: 'green',
  modifier: 'blue',
}

const impactLabels: Record<Variant['impact'], string> = {
  high: '高',
  moderate: '中',
  low: '低',
  modifier: '修饰',
}

const typeColors: Record<Variant['type'], string> = {
  SNP: 'blue',
  Ins: 'green',
  Del: 'red',
}

const clinvarColors: Record<string, string> = {
  Pathogenic: '#ff4d4f',
  'Likely pathogenic': '#fa8c16',
  Benign: '#52c41a',
  'Likely benign': '#95de64',
  'Uncertain significance': '#8c8c8c',
}

const VariantsPage = () => {
  const navigate = useNavigate()
  const { taskId } = useParams()
  const { variants, currentTask, setSelectedVariant, selectedVariant, loadTaskData } =
    useAppStore()
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [filterDrawerVisible, setFilterDrawerVisible] = useState(false)

  const [searchText, setSearchText] = useState('')
  const [typeFilter, setTypeFilter] = useState<string[]>([])
  const [impactFilter, setImpactFilter] = useState<string[]>([])
  const [geneFilter, setGeneFilter] = useState<string[]>([])
  const [qualityRange, setQualityRange] = useState<[number, number]>([0, 1000])
  const [depthRange, setDepthRange] = useState<[number, number]>([0, 200])
  const [hasClinvarFilter, setHasClinvarFilter] = useState<string>('all')

  useEffect(() => {
    if (taskId) {
      loadTaskData(taskId)
    }
  }, [taskId, loadTaskData])

  const filteredVariants = useMemo(() => {
    let result = [...variants]

    if (searchText) {
      const search = searchText.toLowerCase()
      result = result.filter(
        (v) =>
          v.gene.toLowerCase().includes(search) ||
          v.chromosome.toLowerCase().includes(search) ||
          v.id.toLowerCase().includes(search) ||
          v.consequence?.toLowerCase().includes(search),
      )
    }

    if (typeFilter.length > 0) {
      result = result.filter((v) => typeFilter.includes(v.type))
    }

    if (impactFilter.length > 0) {
      result = result.filter((v) => impactFilter.includes(v.impact))
    }

    if (geneFilter.length > 0) {
      result = result.filter((v) => geneFilter.includes(v.gene))
    }

    result = result.filter(
      (v) => v.quality >= qualityRange[0] && v.quality <= qualityRange[1],
    )

    result = result.filter(
      (v) => v.depth >= depthRange[0] && v.depth <= depthRange[1],
    )

    if (hasClinvarFilter === 'yes') {
      result = result.filter((v) => !!v.clinvar)
    } else if (hasClinvarFilter === 'no') {
      result = result.filter((v) => !v.clinvar)
    }

    return result
  }, [variants, searchText, typeFilter, impactFilter, geneFilter, qualityRange, depthRange, hasClinvarFilter])

  const allGenes = useMemo(() => {
    const genes = new Set(variants.map((v) => v.gene))
    return Array.from(genes).sort()
  }, [variants])

  const stats = useMemo(() => {
    return {
      total: variants.length,
      snp: variants.filter((v) => v.type === 'SNP').length,
      indel: variants.filter((v) => v.type !== 'SNP').length,
      highImpact: variants.filter((v) => v.impact === 'high').length,
      withClinvar: variants.filter((v) => v.clinvar).length,
    }
  }, [variants])

  const handleViewVariant = (variant: Variant) => {
    setSelectedVariant(variant)
    setDrawerVisible(true)
  }

  const handleViewInBrowser = (variant: Variant) => {
    setSelectedVariant(variant)
    navigate(`/genome-browser/${taskId}?variant=${variant.id}`)
  }

  const handleExportVCF = () => {
    if (filteredVariants.length === 0) {
      message.warning('没有可导出的变异数据')
      return
    }
    exportVCF(filteredVariants, `${currentTask?.name || 'variants'}.vcf`)
    message.success(`已导出 ${filteredVariants.length} 条变异为 VCF 格式`)
  }

  const handleExportExcel = () => {
    if (filteredVariants.length === 0) {
      message.warning('没有可导出的变异数据')
      return
    }
    exportExcel(filteredVariants, `${currentTask?.name || 'variants'}.xlsx`)
    message.success(`已导出 ${filteredVariants.length} 条变异为 Excel 格式`)
  }

  const columns = [
    {
      title: '位置',
      key: 'position',
      width: 180,
      fixed: 'left' as const,
      render: (_: unknown, record: Variant) => (
        <Space size={4}>
          <Text strong>{record.chromosome}</Text>
          <Text type="secondary">:</Text>
          <Text>{record.position.toLocaleString()}</Text>
        </Space>
      ),
      sorter: (a: Variant, b: Variant) => {
        const chrA = parseInt(a.chromosome.replace('chr', ''))
        const chrB = parseInt(b.chromosome.replace('chr', ''))
        if (chrA !== chrB) return chrA - chrB
        return a.position - b.position
      },
    },
    {
      title: '参考/变异',
      key: 'ref_alt',
      width: 100,
      render: (_: unknown, record: Variant) => (
        <Space direction="vertical" size={0}>
          <Text style={{ fontFamily: 'monospace', fontSize: 12 }}>
            {record.ref}
          </Text>
          <Text type="secondary" style={{ fontSize: 10 }}>
            ↓
          </Text>
          <Text type="danger" style={{ fontFamily: 'monospace', fontSize: 12 }}>
            {record.alt}
          </Text>
        </Space>
      ),
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 80,
      render: (type: Variant['type']) => (
        <Tag color={typeColors[type]}>{type}</Tag>
      ),
      filters: [
        { text: 'SNP', value: 'SNP' },
        { text: 'Insertion', value: 'Ins' },
        { text: 'Deletion', value: 'Del' },
      ],
      onFilter: (value: React.Key, record: Variant) =>
        record.type === value,
    },
    {
      title: '基因',
      dataIndex: 'gene',
      key: 'gene',
      width: 100,
      render: (gene: string) => (
        <Tag color="blue">{gene}</Tag>
      ),
    },
    {
      title: '影响程度',
      dataIndex: 'impact',
      key: 'impact',
      width: 100,
      render: (impact: Variant['impact']) => (
        <Tag color={impactColors[impact]}>{impactLabels[impact]}</Tag>
      ),
      filters: [
        { text: '高', value: 'high' },
        { text: '中', value: 'moderate' },
        { text: '低', value: 'low' },
        { text: '修饰', value: 'modifier' },
      ],
      onFilter: (value: React.Key, record: Variant) =>
        record.impact === value,
    },
    {
      title: '功能后果',
      dataIndex: 'consequence',
      key: 'consequence',
      width: 160,
      ellipsis: true,
    },
    {
      title: '质量',
      dataIndex: 'quality',
      key: 'quality',
      width: 80,
      sorter: (a: Variant, b: Variant) => a.quality - b.quality,
    },
    {
      title: '深度',
      dataIndex: 'depth',
      key: 'depth',
      width: 80,
      sorter: (a: Variant, b: Variant) => a.depth - b.depth,
    },
    {
      title: '变异频率',
      dataIndex: 'variantFreq',
      key: 'variantFreq',
      width: 100,
      render: (freq: number) => `${(freq * 100).toFixed(1)}%`,
      sorter: (a: Variant, b: Variant) => a.variantFreq - b.variantFreq,
    },
    {
      title: 'ClinVar',
      key: 'clinvar',
      width: 140,
      render: (_: unknown, record: Variant) => {
        if (!record.clinvar) {
          return <Text type="secondary">-</Text>
        }
        return (
          <Popover
            title={record.clinvar.accession}
            content={
              <div style={{ maxWidth: 300 }}>
                <div><Text type="secondary">临床意义：</Text><Text strong style={{ color: clinvarColors[record.clinvar!.significance] || '#999' }}>{record.clinvar!.significance}</Text></div>
                <div><Text type="secondary">相关疾病：</Text>{record.clinvar!.disease}</div>
              </div>
            }
          >
            <Tag color={clinvarColors[record.clinvar.significance] ? undefined : 'default'} style={{ borderColor: clinvarColors[record.clinvar.significance], color: clinvarColors[record.clinvar.significance] }}>
              {record.clinvar.significance}
            </Tag>
          </Popover>
        )
      },
    },
    {
      title: 'gnomAD AF',
      key: 'gnomad',
      width: 100,
      render: (_: unknown, record: Variant) => {
        if (!record.gnomad?.af) return <Text type="secondary">-</Text>
        return (
          <Tooltip title={`人群: ${record.gnomad?.population}\n最大频率: ${record.gnomad?.af_popmax?.toExponential(2)}`}>
            <Text code>{record.gnomad.af.toExponential(2)}</Text>
          </Tooltip>
        )
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 140,
      fixed: 'right' as const,
      render: (_: unknown, record: Variant) => (
        <Space size="small">
          <Tooltip title="查看详情">
            <Button
              type="link"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => handleViewVariant(record)}
            >
              详情
            </Button>
          </Tooltip>
          <Tooltip title="基因组浏览器">
            <Button
              type="link"
              size="small"
              icon={<EnvironmentOutlined />}
              onClick={() => handleViewInBrowser(record)}
            >
              浏览器
            </Button>
          </Tooltip>
        </Space>
      ),
    },
  ]

  if (!currentTask) {
    return (
      <Card style={{ textAlign: 'center', padding: '60px 0' }}>
        <Text type="secondary">加载中...</Text>
      </Card>
    )
  }

  return (
    <div>
      <Card style={{ marginBottom: 16 }} size="small">
        <Space>
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/tasks')}
          >
            返回任务列表
          </Button>
          <Breadcrumb items={[
            { title: '任务管理', onClick: () => navigate('/tasks') },
            { title: currentTask.name },
            { title: '变异检测' },
          ]} />
        </Space>
      </Card>

      <div style={{ background: '#fff', borderRadius: 8, padding: 24 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 24,
          }}
        >
          <div>
            <Title level={3} style={{ margin: 0, marginBottom: 8 }}>
              <TableOutlined style={{ marginRight: 8, color: '#1890ff' }} />
              {currentTask.name} - 变异检测结果
            </Title>
            <Text type="secondary">
              共检测到 {variants.length} 个变异位点，包括 {stats.snp} 个 SNP 和 {stats.indel} 个 Indel
            </Text>
          </div>
          <Space>
            <Button
              icon={<FilterOutlined />}
              onClick={() => setFilterDrawerVisible(true)}
            >
              高级筛选
            </Button>
            <Button icon={<ExportOutlined />} onClick={handleExportVCF}>
              导出 VCF
            </Button>
            <Button type="primary" icon={<DownloadOutlined />} onClick={handleExportExcel}>
              导出 Excel
            </Button>
          </Space>
        </div>

        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={5}>
            <Card size="small">
              <Statistic title="总变异数" value={stats.total} suffix="个" />
            </Card>
          </Col>
          <Col span={5}>
            <Card size="small">
              <Statistic
                title="SNP"
                value={stats.snp}
                valueStyle={{ color: '#1890ff' }}
                suffix="个"
              />
            </Card>
          </Col>
          <Col span={5}>
            <Card size="small">
              <Statistic
                title="Indel"
                value={stats.indel}
                valueStyle={{ color: '#722ed1' }}
                suffix="个"
              />
            </Card>
          </Col>
          <Col span={5}>
            <Card size="small">
              <Statistic
                title="高影响变异"
                value={stats.highImpact}
                valueStyle={{ color: '#ff4d4f' }}
                suffix="个"
              />
            </Card>
          </Col>
          <Col span={4}>
            <Card size="small">
              <Statistic
                title="有ClinVar注释"
                value={stats.withClinvar}
                valueStyle={{ color: '#52c41a' }}
                suffix="个"
              />
            </Card>
          </Col>
        </Row>

        <Card size="small" style={{ marginBottom: 16 }}>
          <Space wrap>
            <Input
              placeholder="搜索基因、位置、功能..."
              prefix={<SearchOutlined />}
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 280 }}
              allowClear
            />
            <Select
              mode="multiple"
              placeholder="变异类型"
              style={{ minWidth: 160 }}
              value={typeFilter}
              onChange={setTypeFilter}
              allowClear
            >
              <Option value="SNP">SNP</Option>
              <Option value="Ins">Insertion</Option>
              <Option value="Del">Deletion</Option>
            </Select>
            <Select
              mode="multiple"
              placeholder="影响程度"
              style={{ minWidth: 160 }}
              value={impactFilter}
              onChange={setImpactFilter}
              allowClear
            >
              <Option value="high">高</Option>
              <Option value="moderate">中</Option>
              <Option value="low">低</Option>
              <Option value="modifier">修饰</Option>
            </Select>
            <Select
              mode="multiple"
              placeholder="基因"
              style={{ minWidth: 200 }}
              value={geneFilter}
              onChange={setGeneFilter}
              allowClear
              showSearch
              filterOption={(input, option) =>
                (option?.value as string).toLowerCase().includes(input.toLowerCase())
              }
            >
              {allGenes.map((gene) => (
                <Option key={gene} value={gene}>
                  {gene}
                </Option>
              ))}
            </Select>
            <Text type="secondary">
              筛选结果: {filteredVariants.length} 条
            </Text>
          </Space>
        </Card>

        <Table
          columns={columns as any}
          dataSource={filteredVariants}
          rowKey="id"
          scroll={{ x: 1400, y: 600 }}
          pagination={{
            pageSize: 25,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条变异`,
            pageSizeOptions: ['25', '50', '100', '200'],
          }}
          size="middle"
        />
      </div>

      <Drawer
        title="变异详情"
        placement="right"
        width={600}
        open={drawerVisible}
        onClose={() => setDrawerVisible(false)}
        extra={
          <Space>
            <Button
              icon={<EnvironmentOutlined />}
              onClick={() => {
                setDrawerVisible(false)
                if (selectedVariant) {
                  handleViewInBrowser(selectedVariant)
                }
              }}
            >
              在基因组浏览器中查看
            </Button>
          </Space>
        }
      >
        {selectedVariant && (
          <div>
            <Card
              size="small"
              style={{ marginBottom: 16, background: '#fafafa' }}
            >
              <Space direction="vertical" style={{ width: '100%' }} size={8}>
                <Space>
                  <Text type="secondary">基因组位置:</Text>
                  <Text strong>
                    {selectedVariant.chromosome}:{selectedVariant.position.toLocaleString()}
                  </Text>
                </Space>
                <Space>
                  <Text type="secondary">参考/变异:</Text>
                  <span
                    style={{ fontFamily: 'monospace', background: '#e6f7ff', padding: '2px 6px', borderRadius: 4 }}
                  >
                    {selectedVariant.ref}
                  </span>
                  <span style={{ color: '#999' }}>→</span>
                  <span
                    style={{ fontFamily: 'monospace', background: '#fff1f0', padding: '2px 6px', borderRadius: 4 }}
                  >
                    {selectedVariant.alt}
                  </span>
                </Space>
                <Space>
                  <Tag color={typeColors[selectedVariant.type]}>
                    {selectedVariant.type}
                  </Tag>
                  <Tag color={impactColors[selectedVariant.impact]}>
                    影响: {impactLabels[selectedVariant.impact]}
                  </Tag>
                  <Tag color="blue">{selectedVariant.gene}</Tag>
                </Space>
              </Space>
            </Card>

            <Divider orientation="left">基本信息</Divider>
            <Descriptions column={2} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="变异ID">{selectedVariant.id}</Descriptions.Item>
              <Descriptions.Item label="基因">{selectedVariant.gene}</Descriptions.Item>
              <Descriptions.Item label="质量值">{selectedVariant.quality}</Descriptions.Item>
              <Descriptions.Item label="测序深度">{selectedVariant.depth}x</Descriptions.Item>
              <Descriptions.Item label="变异频率">
                {(selectedVariant.variantFreq * 100).toFixed(2)}%
              </Descriptions.Item>
              <Descriptions.Item label="外显子">
                {selectedVariant.exon || '-'}
              </Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">功能注释</Divider>
            <Descriptions column={1} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="功能后果">
                {selectedVariant.consequence || '-'}
              </Descriptions.Item>
              <Descriptions.Item label="HGVS c.DNA">
                {selectedVariant.hgvsc ? (
                  <Text code>{selectedVariant.hgvsc}</Text>
                ) : '-'}
              </Descriptions.Item>
              <Descriptions.Item label="HGVS 蛋白质">
                {selectedVariant.hgvsp ? (
                  <Text code>{selectedVariant.hgvsp}</Text>
                ) : '-'}
              </Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">
              <Space>
                <ExperimentOutlined />
                ClinVar 注释
              </Space>
            </Divider>
            {selectedVariant.clinvar ? (
              <Card size="small" style={{ marginBottom: 16 }}>
                <Row gutter={16}>
                  <Col span={12}>
                    <div style={{ marginBottom: 8 }}>
                      <Text type="secondary">临床意义</Text>
                    </div>
                    <Badge
                      status="processing"
                      text={selectedVariant.clinvar.significance}
                      style={{
                        color: clinvarColors[selectedVariant.clinvar.significance] || '#999',
                        fontWeight: 500,
                      }}
                    />
                  </Col>
                  <Col span={12}>
                    <div style={{ marginBottom: 8 }}>
                      <Text type="secondary">相关疾病</Text>
                    </div>
                    <Text>{selectedVariant.clinvar.disease || '-'}</Text>
                  </Col>
                </Row>
                <div style={{ marginTop: 12 }}>
                  <Text type="secondary">Accession: </Text>
                  <Text code>{selectedVariant.clinvar.accession}</Text>
                </div>
              </Card>
            ) : (
              <Card size="small" style={{ textAlign: 'center', marginBottom: 16 }}>
                <Text type="secondary">
                  <InfoCircleOutlined /> 该变异在 ClinVar 数据库中暂无记录
                </Text>
              </Card>
            )}

            <Divider orientation="left">gnomAD 频率</Divider>
            {selectedVariant.gnomad ? (
              <Card size="small">
                <Row gutter={16}>
                  <Col span={8}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 20, fontWeight: 600, color: '#1890ff' }}>
                        {selectedVariant.gnomad.af?.toExponential(3)}
                      </div>
                      <Text type="secondary" style={{ fontSize: 12 }}>总频率</Text>
                    </div>
                  </Col>
                  <Col span={8}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 20, fontWeight: 600, color: '#722ed1' }}>
                        {selectedVariant.gnomad.af_popmax?.toExponential(3)}
                      </div>
                      <Text type="secondary" style={{ fontSize: 12 }}>最大人群频率</Text>
                    </div>
                  </Col>
                  <Col span={8}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 20, fontWeight: 600, color: '#52c41a' }}>
                        {selectedVariant.gnomad.population}
                      </div>
                      <Text type="secondary" style={{ fontSize: 12 }}>最大人群</Text>
                    </div>
                  </Col>
                </Row>
              </Card>
            ) : (
              <Card size="small" style={{ textAlign: 'center' }}>
                <Text type="secondary">
                  <InfoCircleOutlined /> 该变异在 gnomAD 数据库中暂无频率记录
                </Text>
              </Card>
            )}
          </div>
        )}
      </Drawer>

      <Drawer
        title="高级筛选"
        placement="right"
        width={360}
        open={filterDrawerVisible}
        onClose={() => setFilterDrawerVisible(false)}
        extra={
          <Button
            type="primary"
            size="small"
            onClick={() => setFilterDrawerVisible(false)}
          >
            应用
          </Button>
        }
      >
        <div>
          <div className="section-title">质量值范围</div>
          <Slider
            range
            min={0}
            max={1000}
            value={qualityRange}
            onChange={(value) => setQualityRange(value as [number, number])}
            marks={{
              0: '0',
              250: '250',
              500: '500',
              750: '750',
              1000: '1000',
            }}
          />
          <Text type="secondary" style={{ fontSize: 12 }}>
            范围: {qualityRange[0]} - {qualityRange[1]}
          </Text>

          <div className="section-title" style={{ marginTop: 24 }}>
            测序深度范围
          </div>
          <Slider
            range
            min={0}
            max={200}
            value={depthRange}
            onChange={(value) => setDepthRange(value as [number, number])}
            marks={{
              0: '0',
              50: '50',
              100: '100',
              150: '150',
              200: '200',
            }}
          />
          <Text type="secondary" style={{ fontSize: 12 }}>
            范围: {depthRange[0]}x - {depthRange[1]}x
          </Text>

          <div className="section-title" style={{ marginTop: 24 }}>
            ClinVar 注释
          </div>
          <Select
            style={{ width: '100%' }}
            value={hasClinvarFilter}
            onChange={setHasClinvarFilter}
          >
            <Option value="all">全部</Option>
            <Option value="yes">有 ClinVar 注释</Option>
            <Option value="no">无 ClinVar 注释</Option>
          </Select>

          <Divider />

          <Space>
            <Button
              size="small"
              onClick={() => {
                setQualityRange([0, 1000])
                setDepthRange([0, 200])
                setHasClinvarFilter('all')
                setTypeFilter([])
                setImpactFilter([])
                setGeneFilter([])
                setSearchText('')
              }}
            >
              重置所有筛选
            </Button>
          </Space>
        </div>
      </Drawer>
    </div>
  )
}

export default VariantsPage
