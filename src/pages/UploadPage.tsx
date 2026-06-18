import { useState } from 'react'
import {
  Card,
  Form,
  Input,
  Select,
  Button,
  Upload,
  Radio,
  Steps,
  message,
  Space,
  Divider,
  Typography,
  Row,
  Col,
  Tag,
} from 'antd'
import {
  UploadOutlined,
  InboxOutlined,
  ExperimentOutlined,
  SettingOutlined,
  PlayCircleOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import type { UploadFile, UploadProps } from 'antd/es/upload/interface'
import { referenceGenomes, alignerTools } from '@/mocks'
import { useAppStore } from '@/store/appStore'
import type { Task } from '@/types'

const { Title, Text, Paragraph } = Typography
const { Dragger } = Upload
const { Option } = Select
const { Step } = Steps

const UploadPage = () => {
  const navigate = useNavigate()
  const addTask = useAppStore((state) => state.addTask)
  const [currentStep, setCurrentStep] = useState(0)
  const [form] = Form.useForm()
  const [fileList, setFileList] = useState<UploadFile[]>([])
  const [pairEnd, setPairEnd] = useState(true)

  const uploadProps: UploadProps = {
    fileList,
    multiple: true,
    accept: '.fastq,.fastq.gz,.fq,.fq.gz',
    beforeUpload: (file) => {
      const isFastq =
        file.name.endsWith('.fastq') ||
        file.name.endsWith('.fastq.gz') ||
        file.name.endsWith('.fq') ||
        file.name.endsWith('.fq.gz')
      if (!isFastq) {
        message.error('只能上传 FASTQ 格式的文件!')
        return Upload.LIST_IGNORE
      }
      setFileList((prev) => [...prev, file])
      return false
    },
    onRemove: (file) => {
      setFileList((prev) => prev.filter((f) => f.uid !== file.uid))
    },
  }

  const handleNext = () => {
    if (currentStep === 0) {
      if (fileList.length === 0) {
        message.error('请至少上传一个 FASTQ 文件')
        return
      }
      if (pairEnd && fileList.length < 2) {
        message.warning('双端测序建议上传两个文件 (R1 和 R2)')
      }
    }
    setCurrentStep(currentStep + 1)
  }

  const handlePrev = () => {
    setCurrentStep(currentStep - 1)
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
      const taskId = `task-${Date.now()}`
      const now = new Date().toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).replace(/\//g, '-')

      const newTask: Task = {
        id: taskId,
        name: values.taskName,
        status: 'pending',
        referenceGenome: values.referenceGenome,
        aligner: values.aligner,
        createdAt: now,
        updatedAt: now,
        progress: 0,
        sampleName: values.sampleName,
      }

      addTask(newTask)
      message.success('任务提交成功！正在调度计算节点...')

      setTimeout(() => {
        navigate('/tasks')
      }, 1500)
    } catch (error) {
      message.error('请填写完整的任务信息')
    }
  }

  const selectedGenome = referenceGenomes.find(
    (g) => g.id === form.getFieldValue('referenceGenome'),
  )
  const selectedAligner = alignerTools.find(
    (a) => a.id === form.getFieldValue('aligner'),
  )

  return (
    <div style={{ background: '#fff', borderRadius: 8, padding: 24 }}>
      <Title level={3} style={{ marginTop: 0, marginBottom: 8 }}>
        <ExperimentOutlined style={{ marginRight: 8, color: '#1890ff' }} />
        新建比对任务
      </Title>
      <Paragraph type="secondary" style={{ marginBottom: 24 }}>
        上传 FASTQ 格式的测序数据，选择参考基因组和比对工具，系统将自动调度计算节点执行比对和变异检测流程。
      </Paragraph>

      <Steps current={currentStep} style={{ marginBottom: 32 }}>
        <Step title="上传数据" icon={<UploadOutlined />} />
        <Step title="设置参数" icon={<SettingOutlined />} />
        <Step title="确认提交" icon={<PlayCircleOutlined />} />
      </Steps>

      {currentStep === 0 && (
        <Card>
          <div style={{ marginBottom: 16 }}>
            <Text strong style={{ fontSize: 16 }}>
              测序类型
            </Text>
          </div>
          <Radio.Group
            value={pairEnd}
            onChange={(e) => setPairEnd(e.target.value)}
            style={{ marginBottom: 24 }}
          >
            <Radio.Button value={true}>双端测序 (Paired-end)</Radio.Button>
            <Radio.Button value={false}>单端测序 (Single-end)</Radio.Button>
          </Radio.Group>

          <Dragger {...uploadProps}>
            <p className="ant-upload-drag-icon">
              <InboxOutlined />
            </p>
            <p className="ant-upload-text">点击或拖拽文件到此区域上传</p>
            <p className="ant-upload-hint">
              支持 .fastq, .fastq.gz, .fq, .fq.gz 格式文件
              {pairEnd && '，请上传 R1 和 R2 两个文件'}
            </p>
          </Dragger>

          {fileList.length > 0 && (
            <div style={{ marginTop: 16 }}>
              <Text type="secondary">
                已选择 {fileList.length} 个文件，共{' '}
                {fileList.reduce((sum, f) => sum + (f.size || 0), 0) / 1024 / 1024 > 1024
                  ? (
                      fileList.reduce((sum, f) => sum + (f.size || 0), 0) /
                      1024 /
                      1024 /
                      1024
                    ).toFixed(2) + ' GB'
                  : (
                      fileList.reduce((sum, f) => sum + (f.size || 0), 0) /
                      1024 /
                      1024
                    ).toFixed(2) + ' MB'}
              </Text>
            </div>
          )}
        </Card>
      )}

      {currentStep === 1 && (
        <Card>
          <Form
            form={form}
            layout="vertical"
            initialValues={{
              referenceGenome: 'hg38',
              aligner: 'bwa',
              taskName: `比对任务_${new Date().toLocaleDateString('zh-CN')}`,
            }}
          >
            <Row gutter={24}>
              <Col span={12}>
                <Form.Item
                  name="taskName"
                  label="任务名称"
                  rules={[{ required: true, message: '请输入任务名称' }]}
                >
                  <Input placeholder="请输入任务名称" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="sampleName" label="样本名称">
                  <Input placeholder="请输入样本名称（可选）" />
                </Form.Item>
              </Col>
            </Row>

            <Divider orientation="left">参考基因组</Divider>

            <Form.Item
              name="referenceGenome"
              label="选择参考基因组"
              rules={[{ required: true, message: '请选择参考基因组' }]}
            >
              <Select style={{ width: '100%' }}>
                {referenceGenomes.map((genome) => (
                  <Option key={genome.id} value={genome.id}>
                    <Space>
                      <span>{genome.name}</span>
                      <Tag color="blue">{genome.version}</Tag>
                      <Text type="secondary">{genome.size}</Text>
                    </Space>
                  </Option>
                ))}
              </Select>
            </Form.Item>

            {selectedGenome && (
              <Card
                size="small"
                style={{ marginBottom: 24, background: '#fafafa' }}
              >
                <Text type="secondary">{selectedGenome.description}</Text>
              </Card>
            )}

            <Divider orientation="left">比对工具</Divider>

            <Form.Item
              name="aligner"
              label="选择比对工具"
              rules={[{ required: true, message: '请选择比对工具' }]}
            >
              <Radio.Group style={{ width: '100%' }}>
                <Row gutter={16}>
                  {alignerTools.map((aligner) => (
                    <Col span={12} key={aligner.id}>
                      <Radio.Button
                        value={aligner.id}
                        style={{
                          width: '100%',
                          height: 'auto',
                          padding: '12px 16px',
                          textAlign: 'left',
                          lineHeight: 1.5,
                        }}
                      >
                        <div style={{ fontWeight: 600, marginBottom: 4 }}>
                          {aligner.name}
                        </div>
                        <div style={{ fontSize: 12, color: '#999' }}>
                          {aligner.description}
                        </div>
                        <Tag
                          color={aligner.type === 'dna' ? 'green' : 'purple'}
                          style={{ marginTop: 8 }}
                        >
                          {aligner.type === 'dna' ? 'DNA-seq' : 'RNA-seq'}
                        </Tag>
                      </Radio.Button>
                    </Col>
                  ))}
                </Row>
              </Radio.Group>
            </Form.Item>
          </Form>
        </Card>
      )}

      {currentStep === 2 && (
        <Card>
          <Title level={5}>任务信息确认</Title>
          <Row gutter={24} style={{ marginTop: 16 }}>
            <Col span={12}>
              <div style={{ marginBottom: 16 }}>
                <Text type="secondary">任务名称：</Text>
                <br />
                <Text strong style={{ fontSize: 16 }}>
                  {form.getFieldValue('taskName') || '-'}
                </Text>
              </div>
              <div style={{ marginBottom: 16 }}>
                <Text type="secondary">样本名称：</Text>
                <br />
                <Text strong>{form.getFieldValue('sampleName') || '-'}</Text>
              </div>
              <div style={{ marginBottom: 16 }}>
                <Text type="secondary">测序类型：</Text>
                <br />
                <Text strong>{pairEnd ? '双端测序' : '单端测序'}</Text>
              </div>
            </Col>
            <Col span={12}>
              <div style={{ marginBottom: 16 }}>
                <Text type="secondary">参考基因组：</Text>
                <br />
                <Text strong>{selectedGenome?.name} - {selectedGenome?.version}</Text>
              </div>
              <div style={{ marginBottom: 16 }}>
                <Text type="secondary">比对工具：</Text>
                <br />
                <Text strong>{selectedAligner?.name}</Text>
              </div>
              <div style={{ marginBottom: 16 }}>
                <Text type="secondary">上传文件数：</Text>
                <br />
                <Text strong>{fileList.length} 个文件</Text>
              </div>
            </Col>
          </Row>

          <Card
            style={{ marginTop: 16, background: '#e6f7ff', borderColor: '#91d5ff' }}
            size="small"
          >
            <Text>
              <strong>预计分析流程：</strong> 质量控制 → 序列比对 → 排序去重 → 变异检测 →
              变异注释 → 结果报告
            </Text>
          </Card>
        </Card>
      )}

      <div style={{ marginTop: 24, textAlign: 'right' }}>
        <Space>
          {currentStep > 0 && (
            <Button onClick={handlePrev}>上一步</Button>
          )}
          {currentStep < 2 && (
            <Button type="primary" onClick={handleNext}>
              下一步
            </Button>
          )}
          {currentStep === 2 && (
            <Button type="primary" onClick={handleSubmit} icon={<PlayCircleOutlined />}>
              提交任务
            </Button>
          )}
        </Space>
      </div>
    </div>
  )
}

export default UploadPage
