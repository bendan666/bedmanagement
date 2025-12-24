import React, { useState } from "react";
import { Layout, Menu, Modal, Button } from "antd";
import { LogoutOutlined } from "@ant-design/icons";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Bed,
  Info,
  User,
  Users,
  Calendar,
  CreditCard,
  FileText,
  Clock,
  UserCheck,
  Activity,
} from "lucide-react";
import useUserStore from "../store/useUserStore";
import "./Sidebar.css";

const { Sider } = Layout;

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useUserStore();

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  let menuItems = [
    {
      key: "/bed",
      icon: <Bed size={18} />,
      label: "床位管理",
      hidden: !(
        user?.accessLevel === 1 || user?.accessDescription === "护理人员"
      ),
    },
    { key: "/appointment", icon: <Calendar size={18} />, label: "预约挂号" },
    { key: "/schedule", icon: <Clock size={18} />, label: "排班管理" },
    {
      key: "/patientmanagementpage",
      icon: <FileText size={18} />,
      label: "诊断管理",
    },
    {
      key: "/payrecord",
      icon: <Activity size={18} />,
      label: "账单管理",
    },
    { key: "/patient", icon: <UserCheck size={18} />, label: "病人管理" },
    { key: "/profile", icon: <User size={18} />, label: "个人信息" },
    { key: "/payment", icon: <CreditCard size={18} />, label: "我的钱包" },
    { key: "/about", icon: <Info size={18} />, label: "关于我们" },
  ];

  if (user?.accessLevel === 1) {
    menuItems.splice(3, 0, {
      key: "/staff",
      icon: <Users size={18} />,
      label: "用户管理",
    });
  }

  if (
    !([1].includes(user?.accessLevel) || user?.accessDescription === "财务人员")
  ) {
    // 如果不是 accessLevel 1 且不是财务人员，就隐藏菜单
    menuItems = menuItems.filter((item) => item.key !== "/payrecord");
  }

  if (
    ![1, 2, 3].includes(user?.accessLevel) ||
    user?.accessDescription === "财务人员"
  ) {
    menuItems = menuItems.filter((item) => item.key !== "/patient");
    menuItems = menuItems.filter(
      (item) => item.key !== "/patientmanagementpage"
    );
  }

  if (user?.accessLevel === 5) {
    menuItems = menuItems.filter((item) => item.key !== "/schedule");
  }

  const handleMenuClick = ({ key }) => {
    if (key === "logout") {
      // 显示自定义退出弹窗
      setShowLogoutModal(true);
    } else {
      navigate(key);
    }
  };

  const handleLogoutConfirm = () => {
    setShowLogoutModal(false);
    navigate("/login");
  };

  const handleLogoutCancel = () => {
    setShowLogoutModal(false);
  };

  return (
    <>
      <Sider className="sidebar-container">
        <div className="sidebar-header">🏥 全诊通医疗管理系统</div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          onClick={handleMenuClick}
          items={[
            ...menuItems,
            { type: "divider" },
            { key: "logout", icon: <LogoutOutlined />, label: "退出登录" },
          ]}
          className="sidebar-menu"
        />
        <div className="sidebar-footer">
          <span>
            Created By <b>GIAOTJAMES</b>
          </span>
        </div>
      </Sider>

      {/* 自定义退出弹窗 */}
      <Modal
        title="确认退出"
        open={showLogoutModal}
        onOk={handleLogoutConfirm}
        onCancel={handleLogoutCancel}
        okText="退出"
        cancelText="取消"
      >
        <p>确定要退出登录吗？退出后将返回登录页面。</p>
      </Modal>
    </>
  );
};

export default Sidebar;
