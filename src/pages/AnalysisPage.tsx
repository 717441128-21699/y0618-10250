import { useEffect, useState } from 'react'
import {
  Card,
  Typography,
  Row,
  Col,
  Statistic,
  Select,
  Space,
  Button,
  Breadcrumb,
  Tag,
  Progress,
  Divider,
} from 'antd'
import {
  BarChartOutlined,
  ArrowLeftOutlined,
  ReloadOutlined,
  ExperimentOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons'
import { useNavigate, useParams } from 'react-router-dom'
import ReactECharts from 'echarts-for-react'
import { useAppStore } from '@/store/appStore'
import {
  generateQualityDistribution,
  generateCoverageData,
  referenceGenomes,
  alignerTools,
} from '@/mocks'

const { Title, Text } = Typography
const { Option } = Select

const AnalysisPage = () => {
  const navigate = useNavigate()
  const { taskId } = useParams()
  const { currentTask, alignmentStats, loadTaskData } = useAppStore()
  const [qualityData, setQualityData] = useState<any[]>([])
  const [coverageData, setCoverageData] = useState<any[]>([])
  const [selectedChrom, setSelectedChrom] = useState('chr1')
  const [insertSizeData, setInsertSizeData] = useState<any[]>([])

  useEffect(() => {
    if (taskId) {
      loadTaskData(taskId)
    }
  }, [taskId, loadTaskData])

  useEffect(() => {
    if (alignmentStats) {
      const qualityDist = generateQualityDistribution()
      setQualityData(
        qualityDist.map((d) => [d.quality, d.count]),
      )

      const coverage = generateCoverageData(selectedChrom, 1000000, 1100000)
      setCoverageData(
        coverage.map((d) => [d.position, d.depth]),
      )

      const insertSizes = []
      for (let i = 200; i <= 500; i += 10) {
        const mu = alignmentStats.avgInsertSize
        const sigma = alignmentStats.insertSizeStd
        const y =
          (1 / (sigma * Math.sqrt(2 * Math.PI))) *
          Math.exp(-((i - mu) ** 2) / (2 * sigma ** 2))
        insertSizes.push([i, Math.floor(y * 100000)])
      }
      setInsertSizeData(insertSizes)
    }
  }, [alignmentStats, selectedChrom])

  const qualityChartOption = {
    title: {
      text: '质量评分分布',
      left: 'center',
      textStyle: { fontSize: 14, fontWeight: 600 },
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const data = params[0]
        return `Q${data.value[0]}: ${(data.value[1] / 1000000).toFixed(2)}M reads`
      },
    },
    xAxis: {
      type: 'category',
      name: 'Phred Quality Score',
      nameLocation: 'middle',
      nameGap: 30,
      data: qualityData.map((d) => d[0]),
    },
    yAxis: {
      type: 'value',
      name: 'Reads数量',
      nameLocation: 'middle',
      nameGap: 50,
      axisLabel: {
        formatter: (value: number) => (value / 1000000).toFixed(1) + 'M',
      },
    },
    series: [
      {
        type: 'bar',
        data: qualityData.map((d) => d[1]),
        itemStyle: {
          color: (params: any) => {
            const q = params.dataIndex
            if (q >= 30) return '#52c41a'
            if (q >= 20) return '#faad14'
            return '#ff4d4f'
          },
        },
        markLine: {
          symbol: 'none',
          data: [
            { xAxis: 20, lineStyle: { color: '#faad14', type: 'dashed' } },
            { xAxis: 30, lineStyle: { color: '#52c41a', type: 'dashed' } },
          ],
          label: {
            formatter: 'Q{@x}',
          },
        },
      },
    ],
    grid: { left: 60, right: 20, top: 50, bottom: 60 },
  }

  const coverageChartOption = {
    title: {
      text: `${selectedChrom} 覆盖深度分布`,
      left: 'center',
      textStyle: { fontSize: 14, fontWeight: 600 },
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const data = params[0]
        return `位置: ${data.value[0].toLocaleString()}<br/>深度: ${data.value[1]}x`
      },
    },
    xAxis: {
      type: 'value',
      name: '基因组位置',
      nameLocation: 'middle',
      nameGap: 30,
      axisLabel: {
        formatter: (value: number) => (value / 1000).toFixed(0) + 'kb',
      },
    },
    yAxis: {
      type: 'value',
      name: '测序深度 (x)',
      nameLocation: 'middle',
      nameGap: 40,
    },
    series: [
      {
        type: 'line',
        data: coverageData,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 1.5, color: '#1890ff' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(24, 144, 255, 0.5)' },
              { offset: 1, color: 'rgba(24, 144, 255, 0.05)' },
            ],
          },
        },
      },
    ],
    grid: { left: 60, right: 20, top: 50, bottom: 60 },
    dataZoom: [
      {
        type: 'inside',
        start: 0,
        end: 100,
      },
      {
        type: 'slider',
        start: 0,
        end: 100,
        bottom: 10,
      },
    ],
  }

  const insertSizeChartOption = {
    title: {
      text: '插入片段大小分布',
      left: 'center',
      textStyle: { fontSize: 14, fontWeight: 600 },
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        const data = params[0]
        return `插入大小: ${data.value[0]}bp<br/>频率: ${data.value[1]}`
      },
    },
    xAxis: {
      type: 'value',
      name: '插入片段大小 (bp)',
      nameLocation: 'middle',
      nameGap: 30,
    },
    yAxis: {
      type: 'value',
      name: '频率',
      nameLocation: 'middle',
      nameGap: 40,
    },
    series: [
      {
        type: 'line',
        data: insertSizeData,
        smooth: true,
        symbol: 'none',
        lineStyle: { width: 2, color: '#722ed1' },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(114, 46, 209, 0.4)' },
              { offset: 1, color: 'rgba(114, 46, 209, 0.02)' },
            ],
          },
        },
      },
    ],
    grid: { left: 60, right: 20, top: 50, bottom: 60 },
  }

  if (!currentTask) {
    return (
      <Card style={{ textAlign: 'center', padding: '60px 0' }}>
        <Text type="secondary">加载中...</Text>
      </Card>
    )
  }

  const genome = referenceGenomes.find(
    (g) => g.id === currentTask.referenceGenome,
  )
  const aligner = alignerTools.find((a) => a.id === currentTask.aligner)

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
            { title: '比对统计' },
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
              <BarChartOutlined
                style={{ marginRight: 8, color: '#1890ff' }}
              />
              {currentTask.name} - 比对统计报告
            </Title>
            <Space wrap>
              <Tag color="blue">{genome?.version}</Tag>
              <Tag color="purple">{aligner?.name}</Tag>
              <Tag color="green">样本: {currentTask.sampleName || '未知'}</Tag>
            </Space>
          </div>
          <Space>
            <Button icon={<ReloadOutlined />}>刷新</Button>
            <Button type="primary">导出报告</Button>
          </Space>
        </div>

        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={6}>
            <Card>
              <Statistic
                title="总reads数"
                value={alignmentStats?.totalReads || 0}
                precision={0}
                valueStyle={{ fontSize: 24 }}
                suffix={<Text type="secondary" style={{ fontSize: 14 }}>条</Text>}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="比对率"
                value={alignmentStats?.mappingRate || 0}
                precision={2}
                valueStyle={{ fontSize: 24, color: '#52c41a' }}
                suffix="%"
                prefix={<CheckCircleOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="平均质量值"
                value={alignmentStats?.avgQuality || 0}
                precision={1}
                valueStyle={{ fontSize: 24, color: '#1890ff' }}
                suffix="Q"
                prefix={<ExperimentOutlined />}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card>
              <Statistic
                title="Q30比例"
                value={alignmentStats?.q30Rate || 0}
                precision={1}
                valueStyle={{ fontSize: 24, color: '#722ed1' }}
                suffix="%"
              />
            </Card>
          </Col>
        </Row>

        <Divider orientation="left">质量控制统计</Divider>

        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={12}>
            <Card>
              <ReactECharts option={qualityChartOption} style={{ height: 320 }} />
            </Card>
          </Col>
          <Col span={12}>
            <Card>
              <div style={{ padding: '10px 0' }}>
                <div className="section-title">碱基质量统计</div>
                <Row gutter={16} style={{ marginBottom: 16 }}>
                  <Col span={12}>
                    <div style={{ padding: 12, background: '#f6ffed', borderRadius: 6 }}>
                      <Text type="secondary" style={{ fontSize: 12 }}>总碱基数</Text>
                      <div style={{ fontSize: 20, fontWeight: 600, color: '#52c41a' }}>
                        {alignmentStats
                          ? (alignmentStats.totalBases / 1000000000).toFixed(2) + ' Gb'
                          : '-'}
                      </div>
                    </div>
                  </Col>
                  <Col span={12}>
                    <div style={{ padding: 12, background: '#e6f7ff', borderRadius: 6 }}>
                      <Text type="secondary" style={{ fontSize: 12 }}>Q20碱基数</Text>
                      <div style={{ fontSize: 20, fontWeight: 600, color: '#1890ff' }}>
                        {alignmentStats
                          ? (alignmentStats.q20Bases / 1000000000).toFixed(2) + ' Gb'
                          : '-'}
                      </div>
                    </div>
                  </Col>
                </Row>
                <Row gutter={16} style={{ marginBottom: 16 }}>
                  <Col span={12}>
                    <div style={{ padding: 12, background: '#f9f0ff', borderRadius: 6 }}>
                      <Text type="secondary" style={{ fontSize: 12 }}>Q30碱基数</Text>
                      <div style={{ fontSize: 20, fontWeight: 600, color: '#722ed1' }}>
                        {alignmentStats
                          ? (alignmentStats.q30Bases / 1000000000).toFixed(2) + ' Gb'
                          : '-'}
                      </div>
                    </div>
                  </Col>
                  <Col span={12}>
                    <div style={{ padding: 12, background: '#fff7e6', borderRadius: 6 }}>
                      <Text type="secondary" style={{ fontSize: 12 }}>Q20比例</Text>
                      <div style={{ fontSize: 20, fontWeight: 600, color: '#fa8c16' }}>
                        {alignmentStats ? alignmentStats.q20Rate.toFixed(1) + '%' : '-'}
                      </div>
                    </div>
                  </Col>
                </Row>
                <div>
                  <div style={{ marginBottom: 8 }}>
                    <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                      <Text>Q30 比例</Text>
                      <Text strong>{alignmentStats?.q30Rate.toFixed(1)}%</Text>
                    </Space>
                  </div>
                  <Progress
                    percent={alignmentStats?.q30Rate || 0}
                    strokeColor={{
                      '0%': '#722ed1',
                      '100%': '#1890ff',
                    }}
                    showInfo={false}
                  />
                </div>
              </div>
            </Card>
          </Col>
        </Row>

        <Divider orientation="left">比对质量统计</Divider>

        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={12}>
            <Card>
              <div style={{ marginBottom: 16 }}>
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                  <Text strong>已比对 reads</Text>
                  <Text type="secondary">
                    {alignmentStats?.mappedReads.toLocaleString()} ({alignmentStats?.mappingRate.toFixed(2)}%)
                  </Text>
                </Space>
              </div>
              <Progress
                percent={alignmentStats?.mappingRate || 0}
                strokeColor="#52c41a"
                trailColor="#ffe58f"
                size="small"
              />
              <Row gutter={16} style={{ marginTop: 20 }}>
                <Col span={12}>
                  <div style={{ textAlign: 'center', padding: 12, background: '#f6ffed', borderRadius: 6 }}>
                    <CheckCircleOutlined style={{ fontSize: 24, color: '#52c41a' }} />
                    <div style={{ marginTop: 8, fontSize: 18, fontWeight: 600 }}>
                      {alignmentStats
                        ? (alignmentStats.mappedReads / 1000000).toFixed(1) + 'M'
                        : '-'}
                    </div>
                    <Text type="secondary" style={{ fontSize: 12 }}>已比对</Text>
                  </div>
                </Col>
                <Col span={12}>
                  <div style={{ textAlign: 'center', padding: 12, background: '#fff1f0', borderRadius: 6 }}>
                    <CloseCircleOutlined style={{ fontSize: 24, color: '#ff4d4f' }} />
                    <div style={{ marginTop: 8, fontSize: 18, fontWeight: 600 }}>
                      {alignmentStats
                        ? ((alignmentStats.totalReads - alignmentStats.mappedReads) / 1000000).toFixed(1) + 'M'
                        : '-'}
                    </div>
                    <Text type="secondary" style={{ fontSize: 12 }}>未比对</Text>
                  </div>
                </Col>
              </Row>
            </Card>
          </Col>
          <Col span={12}>
            <Card>
              <ReactECharts option={insertSizeChartOption} style={{ height: 280 }} />
            </Card>
          </Col>
        </Row>

        <Divider orientation="left">覆盖深度分析</Divider>

        <Card>
          <div style={{ marginBottom: 16 }}>
            <Space>
              <Text strong>选择染色体：</Text>
              <Select
                value={selectedChrom}
                onChange={setSelectedChrom}
                style={{ width: 120 }}
              >
                {['chr1', 'chr2', 'chr3', 'chr4', 'chr5', 'chr6', 'chr7', 'chr8', 'chr9', 'chr10',
                  'chr11', 'chr12', 'chr13', 'chr14', 'chr15', 'chr16', 'chr17', 'chr18', 'chr19',
                  'chr20', 'chr21', 'chr22', 'chrX', 'chrY'].map((chr) => (
                  <Option key={chr} value={chr}>{chr}</Option>
                ))}
              </Select>
            </Space>
          </div>
          <ReactECharts option={coverageChartOption} style={{ height: 350 }} />
        </Card>
      </div>
    </div>
  )
}

export default AnalysisPage
