import { useState, useEffect } from 'react'
import {
  Card,
  Table,
  Button,
  Tag,
  Space,
  Typography,
  Progress,
  Input,
  Select,
  Tooltip,
  Popconfirm,
  message,
  Row,
  Col,
} from 'antd'
import {
  UnorderedListOutlined,
  PlayCircleOutlined,
  EyeOutlined,
  DeleteOutlined,
  BarChartOutlined,
  TableOutlined,
  SearchOutlined,
  ReloadOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/appStore'
import type { Task } from '@/types'
import { referenceGenomes, alignerTools } from '@/mocks'

const { Title } = Typography
const { Option } = Select

const statusColors: Record<Task['status'], string> = {
  pending: 'default',
  running: 'processing',
  completed: 'success',
  failed: 'error',
}

const statusLabels: Record<Task['status'], string> = {
  pending: '等待中',
  running: '运行中',
  completed: '已完成',
  failed: '失败',
}

const TasksPage = () => {
  const navigate = useNavigate()
  const { tasks, updateTask } = useAppStore()
  const [filteredTasks, setFilteredTasks] = useState<Task[]>(tasks)
  const [searchText, setSearchText] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  useEffect(() => {
    let result = [...tasks]

    if (searchText) {
      const search = searchText.toLowerCase()
      result = result.filter(
        (task) =>
          task.name.toLowerCase().includes(search) ||
          task.id.toLowerCase().includes(search) ||
          task.sampleName?.toLowerCase().includes(search),
      )
    }

    if (statusFilter !== 'all') {
      result = result.filter((task) => task.status === statusFilter)
    }

    setFilteredTasks(result)
  }, [tasks, searchText, statusFilter])

  useEffect(() => {
    const interval = setInterval(() => {
      tasks.forEach((task) => {
        if (task.status === 'running' && task.progress < 100) {
          const newProgress = Math.min(100, task.progress + Math.random() * 5)
          const updates: Partial<Task> = {
            progress: newProgress,
            updatedAt: new Date().toLocaleString('zh-CN', {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            }).replace(/\//g, '-'),
          }
          if (newProgress >= 100) {
            updates.status = 'completed'
            updates.mappingRate = 95 + Math.random() * 4
            updates.avgCoverage = 25 + Math.random() * 50
            updates.readCount = Math.floor(Math.random() * 100000000 + 20000000)
            updates.mappedCount = Math.floor(
              (updates.readCount || 0) * (updates.mappingRate || 95) / 100,
            )
            message.success(`任务 ${task.name} 已完成！`)
          }
          updateTask(task.id, updates)
        }

        if (task.status === 'pending') {
          if (Math.random() > 0.7) {
            updateTask(task.id, {
              status: 'running',
              progress: 1,
              updatedAt: new Date().toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              }).replace(/\//g, '-'),
            })
          }
        }
      })
    }, 2000)

    return () => clearInterval(interval)
  }, [tasks, updateTask])

  const getGenomeName = (id: string) => {
    return referenceGenomes.find((g) => g.id === id)?.version || id
  }

  const getAlignerName = (id: string) => {
    return alignerTools.find((a) => a.id === id)?.name || id
  }

  const columns = [
    {
      title: '任务名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      render: (text: string, record: Task) => (
        <Space direction="vertical" size={0}>
          <span style={{ fontWeight: 500 }}>{text}</span>
          <span style={{ fontSize: 12, color: '#999' }}>{record.id}</span>
        </Space>
      ),
    },
    {
      title: '样本',
      dataIndex: 'sampleName',
      key: 'sampleName',
      width: 120,
      render: (text: string) => text || '-',
    },
    {
      title: '参考基因组',
      dataIndex: 'referenceGenome',
      key: 'referenceGenome',
      width: 140,
      render: (id: string) => (
        <Tag color="blue">{getGenomeName(id)}</Tag>
      ),
    },
    {
      title: '比对工具',
      dataIndex: 'aligner',
      key: 'aligner',
      width: 120,
      render: (id: string) => getAlignerName(id),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: Task['status'], record: Task) => (
        <Space direction="vertical" size={4} style={{ width: '100%' }}>
          <Tag color={statusColors[status]} style={{ margin: 0 }}>
            {statusLabels[status]}
          </Tag>
          {(status === 'running' || status === 'pending') && (
            <Progress
              percent={Math.floor(record.progress)}
              size="small"
              style={{ margin: 0 }}
            />
          )}
        </Space>
      ),
    },
    {
      title: '比对率',
      dataIndex: 'mappingRate',
      key: 'mappingRate',
      width: 100,
      render: (rate?: number) =>
        rate ? `${rate.toFixed(2)}%` : '-',
    },
    {
      title: '平均深度',
      dataIndex: 'avgCoverage',
      key: 'avgCoverage',
      width: 100,
      render: (depth?: number) =>
        depth ? `${depth.toFixed(1)}x` : '-',
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 160,
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right' as const,
      render: (_: unknown, record: Task) => (
        <Space size="small">
          {record.status === 'completed' && (
            <>
              <Tooltip title="查看比对统计">
                <Button
                  type="link"
                  size="small"
                  icon={<BarChartOutlined />}
                  onClick={() => navigate(`/analysis/${record.id}`)}
                >
                  统计
                </Button>
              </Tooltip>
              <Tooltip title="查看变异">
                <Button
                  type="link"
                  size="small"
                  icon={<TableOutlined />}
                  onClick={() => navigate(`/variants/${record.id}`)}
                >
                  变异
                </Button>
              </Tooltip>
            </>
          )}
          <Tooltip title="查看详情">
            <Button
              type="link"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => message.info('详情功能开发中')}
            >
              详情
            </Button>
          </Tooltip>
          <Popconfirm
            title="确定删除此任务吗？"
            description="删除后无法恢复"
            onConfirm={() => message.success('删除成功')}
          >
            <Button
              type="link"
              size="small"
              danger
              icon={<DeleteOutlined />}
            >
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const stats = {
    total: tasks.length,
    running: tasks.filter((t) => t.status === 'running').length,
    completed: tasks.filter((t) => t.status === 'completed').length,
    failed: tasks.filter((t) => t.status === 'failed').length,
  }

  return (
    <div style={{ background: '#fff', borderRadius: 8, padding: 24 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
        }}
      >
        <Title level={3} style={{ margin: 0 }}>
          <UnorderedListOutlined style={{ marginRight: 8, color: '#1890ff' }} />
          任务管理
        </Title>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={() => message.success('已刷新')}>
            刷新
          </Button>
          <Button
            type="primary"
            icon={<PlayCircleOutlined />}
            onClick={() => navigate('/upload')}
          >
            新建任务
          </Button>
        </Space>
      </div>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <div className="stat-card">
            <div className="stat-card-title">总任务数</div>
            <div className="stat-card-value">{stats.total}</div>
          </div>
        </Col>
        <Col span={6}>
          <div className="stat-card">
            <div className="stat-card-title">运行中</div>
            <div className="stat-card-value" style={{ color: '#1890ff' }}>
              {stats.running}
            </div>
          </div>
        </Col>
        <Col span={6}>
          <div className="stat-card">
            <div className="stat-card-title">已完成</div>
            <div className="stat-card-value" style={{ color: '#52c41a' }}>
              {stats.completed}
            </div>
          </div>
        </Col>
        <Col span={6}>
          <div className="stat-card">
            <div className="stat-card-title">失败</div>
            <div className="stat-card-value" style={{ color: '#ff4d4f' }}>
              {stats.failed}
            </div>
          </div>
        </Col>
      </Row>

      <Card size="small" style={{ marginBottom: 16 }}>
        <Space>
          <Input
            placeholder="搜索任务名称、ID或样本"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 280 }}
            allowClear
          />
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 140 }}
          >
            <Option value="all">全部状态</Option>
            <Option value="pending">等待中</Option>
            <Option value="running">运行中</Option>
            <Option value="completed">已完成</Option>
            <Option value="failed">失败</Option>
          </Select>
        </Space>
      </Card>

      <Table
        columns={columns}
        dataSource={filteredTasks}
        rowKey="id"
        scroll={{ x: 1200 }}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条任务`,
        }}
      />
    </div>
  )
}

export default TasksPage
