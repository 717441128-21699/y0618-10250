import { useEffect, useState, useRef, useMemo } from 'react'
import {
  Card,
  Typography,
  Button,
  Space,
  Input,
  Select,
  Breadcrumb,
  Tooltip,
  Row,
  Col,
  Slider,
  Tag,
  Divider,
  Statistic,
  Popover,
} from 'antd'
import {
  AppstoreOutlined,
  ArrowLeftOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  LeftOutlined,
  RightOutlined,
  EnvironmentOutlined,
  ExperimentOutlined,
  InfoCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useAppStore } from '@/store/appStore'
import { generateSequence, generateReads } from '@/mocks'
import type { ReadData } from '@/mocks'
import type { Variant } from '@/types'

const { Title, Text } = Typography
const { Option } = Select

const GenomeBrowserPage = () => {
  const navigate = useNavigate()
  const { taskId } = useParams()
  const [searchParams] = useSearchParams()
  const { currentTask, variants, selectedVariant, setSelectedVariant, loadTaskData } =
    useAppStore()

  const [chromosome, setChromosome] = useState('chr17')
  const [startPos, setStartPos] = useState(43044200)
  const [viewWidth, setViewWidth] = useState(500)
  const [showTracks, setShowTracks] = useState({
    reads: true,
    coverage: true,
    reference: true,
    variants: true,
    genes: true,
  })
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerWidth, setContainerWidth] = useState(800)

  useEffect(() => {
    if (taskId) {
      loadTaskData(taskId)
    }
  }, [taskId, loadTaskData])

  useEffect(() => {
    const variantId = searchParams.get('variant')
    if (variantId && variants.length > 0) {
      const variant = variants.find((v) => v.id === variantId)
      if (variant) {
        setSelectedVariant(variant)
        setChromosome(variant.chromosome)
        setStartPos(Math.max(0, variant.position - Math.floor(viewWidth / 2)))
      }
    }
  }, [searchParams, variants, setSelectedVariant, viewWidth])

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth - 48)
      }
    }
    updateWidth()
    window.addEventListener('resize', updateWidth)
    return () => window.removeEventListener('resize', updateWidth)
  }, [])

  const endPos = startPos + viewWidth

  const sequence = useMemo(() => {
    return generateSequence(viewWidth)
  }, [viewWidth, startPos, chromosome])

  const reads = useMemo(() => {
    return generateReads(startPos, endPos, 80)
  }, [startPos, endPos])

  const coverageData = useMemo(() => {
    const data: number[] = new Array(viewWidth).fill(0)
    reads.forEach((read) => {
      const s = Math.max(0, read.start - startPos)
      const e = Math.min(viewWidth, read.end - startPos)
      for (let i = s; i < e; i++) {
        data[i] = (data[i] || 0) + 1
      }
    })
    return data
  }, [reads, startPos, viewWidth])

  const variantsInView = useMemo(() => {
    return variants.filter(
      (v) =>
        v.chromosome === chromosome &&
        v.position >= startPos &&
        v.position <= endPos,
    )
  }, [variants, chromosome, startPos, endPos])

  const baseToPx = (position: number) => {
    return ((position - startPos) / viewWidth) * containerWidth
  }

  const pxToBase = (px: number) => {
    return Math.floor(startPos + (px / containerWidth) * viewWidth)
  }

  const handleZoomIn = () => {
    const newWidth = Math.max(50, Math.floor(viewWidth * 0.5))
    const center = startPos + Math.floor(viewWidth / 2)
    setViewWidth(newWidth)
    setStartPos(Math.max(0, center - Math.floor(newWidth / 2)))
  }

  const handleZoomOut = () => {
    const newWidth = Math.min(100000, Math.floor(viewWidth * 2))
    const center = startPos + Math.floor(viewWidth / 2)
    setViewWidth(newWidth)
    setStartPos(Math.max(0, center - Math.floor(newWidth / 2)))
  }

  const handlePanLeft = () => {
    setStartPos(Math.max(0, startPos - Math.floor(viewWidth * 0.25)))
  }

  const handlePanRight = () => {
    setStartPos(startPos + Math.floor(viewWidth * 0.25))
  }

  const handleGoToPosition = () => {
    const pos = parseInt(positionInput)
    if (!isNaN(pos) && pos > 0) {
      setStartPos(Math.max(0, pos - Math.floor(viewWidth / 2)))
    }
  }

  const [positionInput, setPositionInput] = useState('')

  const getBaseColor = (base: string) => {
    switch (base.toUpperCase()) {
      case 'A': return '#52c41a'
      case 'T': return '#ff4d4f'
      case 'G': return '#faad14'
      case 'C': return '#1890ff'
      default: return '#bfbfbf'
    }
  }

  const renderReadTracks = useMemo(() => {
    const tracks: ReadData[][] = [[]]
    const sortedReads = [...reads].sort((a, b) => a.start - b.start)

    sortedReads.forEach((read) => {
      let placed = false
      for (let i = 0; i < tracks.length; i++) {
        const track = tracks[i]
        const lastRead = track[track.length - 1]
        if (!lastRead || lastRead.end < read.start) {
          track.push(read)
          placed = true
          break
        }
      }
      if (!placed) {
        tracks.push([read])
      }
    })
    return tracks
  }, [reads])

  const handleVariantClick = (variant: Variant) => {
    setSelectedVariant(variant)
  }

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
            onClick={() => navigate(`/variants/${taskId}`)}
          >
            返回变异列表
          </Button>
          <Breadcrumb items={[
            { title: '任务管理', onClick: () => navigate('/tasks') },
            { title: currentTask.name, onClick: () => navigate(`/variants/${taskId}`) },
            { title: '基因组浏览器' },
          ]} />
        </Space>
      </Card>

      <div style={{ background: '#fff', borderRadius: 8, padding: 24 }} ref={containerRef}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: 20,
          }}
        >
          <div>
            <Title level={3} style={{ margin: 0, marginBottom: 8 }}>
              <AppstoreOutlined style={{ marginRight: 8, color: '#1890ff' }} />
              基因组浏览器
            </Title>
            <Space>
              <Tag color="blue">{chromosome}</Tag>
              <Text type="secondary">
                {startPos.toLocaleString()} - {endPos.toLocaleString()}
              </Text>
              <Text type="secondary">|</Text>
              <Text type="secondary">视图宽度: {viewWidth.toLocaleString()} bp</Text>
            </Space>
          </div>
          <Space wrap>
            <Space.Compact>
              <Select
                value={chromosome}
                onChange={setChromosome}
                style={{ width: 100 }}
              >
                {['chr1', 'chr2', 'chr3', 'chr7', 'chr10', 'chr13', 'chr17', 'chr19', 'chrX', 'chrY'].map(
                  (chr) => (
                    <Option key={chr} value={chr}>
                      {chr}
                    </Option>
                  ),
                )}
              </Select>
              <Input
                placeholder="跳转位置"
                style={{ width: 160 }}
                value={positionInput}
                onChange={(e) => setPositionInput(e.target.value)}
                onPressEnter={handleGoToPosition}
              />
              <Button icon={<EnvironmentOutlined />} onClick={handleGoToPosition}>
                跳转
              </Button>
            </Space.Compact>
            <Button.Group>
              <Tooltip title="缩小">
                <Button icon={<ZoomOutOutlined />} onClick={handleZoomOut} />
              </Tooltip>
              <Tooltip title="放大">
                <Button icon={<ZoomInOutlined />} onClick={handleZoomIn} />
              </Tooltip>
            </Button.Group>
            <Button.Group>
              <Tooltip title="向左移动">
                <Button icon={<LeftOutlined />} onClick={handlePanLeft} />
              </Tooltip>
              <Tooltip title="向右移动">
                <Button icon={<RightOutlined />} onClick={handlePanRight} />
              </Tooltip>
            </Button.Group>
          </Space>
        </div>

        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={6}>
            <Card size="small">
              <Statistic title="区域内变异数" value={variantsInView.length} suffix="个" />
            </Card>
          </Col>
          <Col span={6}>
            <Card size="small">
              <Statistic
                title="平均覆盖深度"
                value={
                  coverageData.length > 0
                    ? Math.round(
                        coverageData.reduce((a, b) => a + b, 0) / coverageData.length,
                      ).toFixed(1)
                    : 0
                }
                suffix="x"
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>
          <Col span={6}>
            <Card size="small">
              <Statistic title="reads数" value={reads.length} suffix="条" />
            </Card>
          </Col>
          <Col span={6}>
            <Card size="small">
              <Statistic
                title="最大深度"
                value={Math.max(...coverageData, 0)}
                suffix="x"
                valueStyle={{ color: '#52c41a' }}
              />
            </Card>
          </Col>
        </Row>

        <Card size="small" style={{ marginBottom: 16 }}>
          <Space wrap>
            <Text strong>轨道显示：</Text>
            <Checkbox
              checked={showTracks.coverage}
              onChange={(e) =>
                setShowTracks({ ...showTracks, coverage: e.target.checked })
              }
            >
              覆盖深度
            </Checkbox>
            <Checkbox
              checked={showTracks.reads}
              onChange={(e) =>
                setShowTracks({ ...showTracks, reads: e.target.checked })
              }
            >
              Reads堆叠
            </Checkbox>
            <Checkbox
              checked={showTracks.reference}
              onChange={(e) =>
                setShowTracks({ ...showTracks, reference: e.target.checked })
              }
            >
              参考序列
            </Checkbox>
            <Checkbox
              checked={showTracks.variants}
              onChange={(e) =>
                setShowTracks({ ...showTracks, variants: e.target.checked })
              }
            >
              变异位点
            </Checkbox>
            <Checkbox
              checked={showTracks.genes}
              onChange={(e) =>
                setShowTracks({ ...showTracks, genes: e.target.checked })
              }
            >
              基因轨道
            </Checkbox>
          </Space>
        </Card>

        <div className="genome-browser">
          <div
            style={{
              display: 'flex',
              borderBottom: '1px solid #e8e8e8',
            }}
          >
            <div
              style={{
                width: 120,
                padding: '8px 12px',
                background: '#fafafa',
                borderRight: '1px solid #e8e8e8',
                fontWeight: 500,
                fontSize: 12,
                color: '#666',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              坐标
            </div>
            <div
              style={{
                flex: 1,
                height: 30,
                position: 'relative',
                borderLeft: '1px solid #f0f0f0',
              }}
            >
              {Array.from({ length: 6 }).map((_, i) => {
                const pos = startPos + (viewWidth / 5) * i
                return (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      left: `${i * 20}%`,
                      top: 8,
                      fontSize: 11,
                      color: '#999',
                      transform: 'translateX(-50%)',
                    }}
                  >
                    {(pos / 1000).toFixed(1)}kb
                  </div>
                )
              })}
            </div>
          </div>

          {showTracks.coverage && (
            <div style={{ display: 'flex', borderBottom: '1px solid #e8e8e8' }}>
              <div
                style={{
                  width: 120,
                  padding: '8px 12px',
                  background: '#fafafa',
                  borderRight: '1px solid #e8e8e8',
                  fontWeight: 500,
                  fontSize: 12,
                  color: '#666',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                覆盖深度
              </div>
              <div style={{ flex: 1, height: 80, position: 'relative', background: '#fefefe' }}>
                <svg
                  width="100%"
                  height="100%"
                  viewBox={`0 0 ${containerWidth} 80`}
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="coverageGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1890ff" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#1890ff" stopOpacity="0.1" />
                    </linearGradient>
                  </defs>
                  <path
                    d={`M 0 80 L ${coverageData
                      .map((d, i) => {
                        const x = (i / coverageData.length) * containerWidth
                        const y = 80 - (d / Math.max(...coverageData, 1)) * 70
                        return `${x} ${y}`
                      })
                      .join(' L ')} L ${containerWidth} 80 Z`}
                    fill="url(#coverageGradient)"
                  />
                  <path
                    d={`M ${coverageData
                      .map((d, i) => {
                        const x = (i / coverageData.length) * containerWidth
                        const y = 80 - (d / Math.max(...coverageData, 1)) * 70
                        return `${x} ${y}`
                      })
                      .join(' L ')}`}
                    fill="none"
                    stroke="#1890ff"
                    strokeWidth={1.5}
                  />
                </svg>
              </div>
            </div>
          )}

          {showTracks.genes && (
            <div style={{ display: 'flex', borderBottom: '1px solid #e8e8e8' }}>
              <div
                style={{
                  width: 120,
                  padding: '8px 12px',
                  background: '#fafafa',
                  borderRight: '1px solid #e8e8e8',
                  fontWeight: 500,
                  fontSize: 12,
                  color: '#666',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                基因
              </div>
              <div style={{ flex: 1, height: 40, position: 'relative' }}>
                <div
                  style={{
                    position: 'absolute',
                    left: '10%',
                    right: '30%',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    height: 16,
                    background: '#722ed1',
                    opacity: 0.7,
                    borderRadius: 2,
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: -18,
                      left: 0,
                      fontSize: 11,
                      color: '#722ed1',
                      fontWeight: 500,
                    }}
                  >
                    BRCA1
                  </div>
                </div>
                <div
                  style={{
                    position: 'absolute',
                    left: '50%',
                    right: '20%',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    height: 16,
                    background: '#13c2c2',
                    opacity: 0.7,
                    borderRadius: 2,
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: -18,
                      left: 0,
                      fontSize: 11,
                      color: '#13c2c2',
                      fontWeight: 500,
                    }}
                  >
                    NBR1
                  </div>
                </div>
              </div>
            </div>
          )}

          {showTracks.variants && (
            <div style={{ display: 'flex', borderBottom: '1px solid #e8e8e8' }}>
              <div
                style={{
                  width: 120,
                  padding: '8px 12px',
                  background: '#fafafa',
                  borderRight: '1px solid #e8e8e8',
                  fontWeight: 500,
                  fontSize: 12,
                  color: '#666',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                变异位点
              </div>
              <div style={{ flex: 1, height: 30, position: 'relative' }}>
                {variantsInView.map((variant) => {
                  const left = baseToPx(variant.position)
                  const color = variant.impact === 'high' ? '#ff4d4f' : variant.impact === 'moderate' ? '#faad14' : '#52c41a'
                  return (
                    <Tooltip
                      key={variant.id}
                      title={`${variant.gene}: ${variant.ref}→${variant.alt}`}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          left: `${left}px`,
                          top: '50%',
                          transform: 'translate(-50%, -50%)',
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          background: color,
                          cursor: 'pointer',
                          border: '2px solid #fff',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
                        }}
                        onClick={() => handleVariantClick(variant)}
                      />
                    </Tooltip>
                  )
                })}
              </div>
            </div>
          )}

          {showTracks.reads && (
            <div style={{ display: 'flex' }}>
              <div
                style={{
                  width: 120,
                  padding: '8px 12px',
                  background: '#fafafa',
                  borderRight: '1px solid #e8e8e8',
                  fontWeight: 500,
                  fontSize: 12,
                  color: '#666',
                  display: 'flex',
                  alignItems: 'flex-start',
                  paddingTop: 12,
                }}
              >
                Reads堆叠
              </div>
              <div
                style={{
                  flex: 1,
                  position: 'relative',
                  overflow: 'hidden',
                  minHeight: 200,
                }}
              >
                {renderReadTracks.map((track, trackIndex) => (
                  <div
                    key={trackIndex}
                    style={{
                      position: 'absolute',
                      top: trackIndex * 14 + 8,
                      left: 0,
                      right: 0,
                      height: 10,
                    }}
                  >
                    {track.map((read) => {
                      const left = baseToPx(read.start)
                      const width = baseToPx(read.end) - baseToPx(read.start)
                      const isForward = read.strand === '+'
                      return (
                        <Tooltip
                          key={read.id}
                          title={`
                            Read: ${read.id}
位置: ${read.start} - ${read.end}
链: ${isForward ? '+' : '-'}
质量: ${read.quality}
                          `}
                        >
                          <div
                            style={{
                              position: 'absolute',
                              left: `${left}px`,
                              width: `${width}px`,
                              height: 8,
                              top: 1,
                              background: isForward ? '#1890ff' : '#52c41a',
                              borderRadius: 2,
                              cursor: 'pointer',
                              transition: 'all 0.15s',
                            }}
                            onMouseEnter={(e) => {
                              ;(e.target as HTMLDivElement).style.height = '10px'
                              ;(e.target as HTMLDivElement).style.top = '0'
                            }}
                            onMouseLeave={(e) => {
                              ;(e.target as HTMLDivElement).style.height = '8px'
                              ;(e.target as HTMLDivElement).style.top = '1px'
                            }}
                          />
                        </Tooltip>
                      )
                    })}
                  </div>
                ))}

                {selectedVariant && (
                  <div
                    className="variant-marker"
                    style={{
                      position: 'absolute',
                      left: `${baseToPx(selectedVariant.position)}px`,
                      top: 0,
                      bottom: 0,
                      width: 2,
                      background: '#ff4d4f',
                      zIndex: 10,
                    }}
                  />
                )}
              </div>
            </div>
          )}

          {showTracks.reference && (
            <div style={{ display: 'flex', borderTop: '1px solid #e8e8e8' }}>
              <div
                style={{
                  width: 120,
                  padding: '8px 12px',
                  background: '#fafafa',
                  borderRight: '1px solid #e8e8e8',
                  fontWeight: 500,
                  fontSize: 12,
                  color: '#666',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                参考序列
              </div>
              <div
                style={{
                  flex: 1,
                  padding: '8px 12px',
                  fontFamily: '"Courier New", Courier, monospace',
                  fontSize: 12,
                  letterSpacing: viewWidth > 200 ? 0 : 2,
                  background: '#fffbe6',
                  overflowX: 'auto',
                  whiteSpace: 'nowrap',
                }}
              >
                {viewWidth > 200
                  ? `${sequence.substring(0, 100)}... (放大查看详细序列)`
                  : sequence.split('').map((base, i) => (
                      <span
                        key={i}
                        style={{
                          color: getBaseColor(base),
                          fontWeight:
                            selectedVariant &&
                            startPos + i === selectedVariant.position
                              ? 'bold'
                              : 'normal',
                          background:
                            selectedVariant &&
                            startPos + i === selectedVariant.position
                              ? '#ffccc7'
                              : 'transparent',
                          padding: '0 1px',
                          borderRadius: 2,
                        }}
                      >
                        {base}
                      </span>
                    ))}
              </div>
            </div>
          )}
        </div>

        {selectedVariant && (
          <div style={{ marginTop: 24 }}>
            <Divider orientation="left">
              <Space>
                <ExperimentOutlined />
                选中的变异
              </Space>
            </Divider>
            <Card size="small">
              <Row gutter={24}>
                <Col span={8}>
                  <div style={{ marginBottom: 8 }}>
                    <Text type="secondary">位置</Text>
                  </div>
                  <Text strong style={{ fontSize: 16 }}>
                    {selectedVariant.chromosome}:{selectedVariant.position.toLocaleString()}
                  </Text>
                </Col>
                <Col span={8}>
                  <div style={{ marginBottom: 8 }}>
                    <Text type="secondary">变异</Text>
                  </div>
                  <Space>
                    <span style={{ fontFamily: 'monospace', background: '#e6f7ff', padding: '4px 8px', borderRadius: 4 }}>
                      {selectedVariant.ref}
                    </span>
                    <span>→</span>
                    <span style={{ fontFamily: 'monospace', background: '#fff1f0', padding: '4px 8px', borderRadius: 4, color: '#ff4d4f' }}>
                      {selectedVariant.alt}
                    </span>
                  </Space>
                </Col>
                <Col span={8}>
                  <div style={{ marginBottom: 8 }}>
                    <Text type="secondary">基因 / 影响</Text>
                  </div>
                  <Space>
                    <Tag color="blue">{selectedVariant.gene}</Tag>
                    <Tag
                      color={
                        selectedVariant.impact === 'high' ? 'red' : selectedVariant.impact === 'moderate' ? 'orange' : 'green'}
                    >
                      {selectedVariant.impact === 'high' ? '高影响' : selectedVariant.impact === 'moderate' ? '中影响' : '低影响'}
                    </Tag>
                  </Space>
                </Col>
              </Row>
              <div style={{ marginTop: 16 }}>
                <Space>
                  <Button type="primary" size="small">
                    查看详细注释
                  </Button>
                  <Button size="small">
                    在 dbSNP 中搜索
                  </Button>
                  <Button size="small">
                    在 UCSC 中查看
                  </Button>
                </Space>
              </div>
            </Card>
          </div>
        )}

        <div style={{ marginTop: 24 }}>
          <Divider orientation="left">
            <Space>
              <InfoCircleOutlined />
              使用说明
            </Space>
          </Divider>
          <div style={{ fontSize: 13, color: '#666', lineHeight: 1.8 }}>
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              <li>使用顶部的缩放按钮或缩放查看不同分辨率的基因组区域</li>
              <li>点击左右箭头按钮或拖拽可平移视图</li>
              <li>输入基因组位置并点击"跳转"可快速定位到指定区域</li>
              <li>点击变异位点标记可查看该变异的详细信息</li>
              <li>蓝色 reads 表示正链，绿色 reads 表示负链</li>
              <li>使用轨道显示选项可切换显示不同的信息轨道</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default GenomeBrowserPage

function Checkbox(props: {
  checked: boolean
  onChange: (e: { target: { checked: boolean } }) => void
  children: React.ReactNode
}) {
  return (
    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
      <input type="checkbox" checked={props.checked} onChange={props.onChange} />
      <span style={{ fontSize: 13 }}>{props.children}</span>
    </label>
  )
}
