import { Layout, Menu, Typography, Avatar, Dropdown, Space } from 'antd'
import {
  UploadOutlined,
  UnorderedListOutlined,
  BarChartOutlined,
  TableOutlined,
  AppstoreOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  ExperimentOutlined,
} from '@ant-design/icons'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'

const { Header, Sider, Content } = Layout
const { Title } = Typography

const MainLayout = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const menuItems = [
    {
      key: '/upload',
      icon: <UploadOutlined />,
      label: '数据上传',
    },
    {
      key: '/tasks',
      icon: <UnorderedListOutlined />,
      label: '任务管理',
    },
    {
      key: '/analysis',
      icon: <BarChartOutlined />,
      label: '比对统计',
    },
    {
      key: '/variants',
      icon: <TableOutlined />,
      label: '变异检测',
    },
    {
      key: '/genome-browser',
      icon: <AppstoreOutlined />,
      label: '基因组浏览器',
    },
  ]

  const userMenuItems = [
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '设置',
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
    },
  ]

  const getSelectedKeys = () => {
    const path = location.pathname
    if (path.startsWith('/analysis') || path.startsWith('/variants') || path.startsWith('/genome-browser')) {
      const taskMatch = menuItems.find((item) => path.startsWith(item.key))
      return taskMatch ? [taskMatch.key] : []
    }
    if (path === '/' || path === '/upload') {
      return ['/upload']
    }
    return [path]
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#001529',
          padding: '0 24px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <ExperimentOutlined style={{ fontSize: 28, color: '#1890ff' }} />
          <Title
            level={4}
            style={{ color: '#fff', margin: 0, fontWeight: 600 }}
          >
            基因序列比对与变异注释分析平台
          </Title>
        </div>
        <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
          <Space style={{ cursor: 'pointer', color: '#fff' }} size={8}>
            <Avatar size={32} icon={<UserOutlined />} />
            <span>研究员</span>
          </Space>
        </Dropdown>
      </Header>
      <Layout>
        <Sider width={200} style={{ background: '#fff' }}>
          <Menu
            mode="inline"
            selectedKeys={getSelectedKeys()}
            style={{ height: '100%', borderRight: 0 }}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
          />
        </Sider>
        <Layout style={{ background: '#f0f2f5' }}>
          <Content
            style={{
              margin: '24px',
              padding: 0,
              minHeight: 280,
            }}
          >
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    </Layout>
  )
}

export default MainLayout
