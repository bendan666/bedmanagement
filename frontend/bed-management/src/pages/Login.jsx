import React, { useState } from "react";
import { Form, Button } from "antd";
import { useNavigate } from "react-router-dom";
import "./Login.css";
import personImg from "../assets/person.png";
import { EyeOutlined, EyeInvisibleOutlined } from "@ant-design/icons";
import { loginAPI } from "../api/auth";
import useUserStore from "../store/useUserStore";
import CustomModal from "../components/CustomModal";

const Login = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [showPassword, setShowPassword] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalConfig, setModalConfig] = useState({});
  const login = useUserStore((state) => state.login);

  const showModal = (title, content, type = "info", onOk = null) => {
    setModalConfig({
      title,
      content,
      type,
      onOk: onOk || (() => setModalVisible(false)),
    });
    setModalVisible(true);
  };

  const onFinish = async (values) => {
    try {
      const res = await loginAPI(values);
      if (res.success) {
        // ✅ 异步登录，获取完整用户信息
        await login(res.data);

        showModal(
          "登录成功",
          `欢迎回来，${res.data.username}（${res.data.role}）`,
          "success",
          () => {
            setModalVisible(false);
            navigate("/appointment"); // 登录成功后跳转
          }
        );
      }
    } catch (err) {
      const errorMessage =
        err.message === "用户名不存在"
          ? "该用户不存在，请重新输入！"
          : err.message === "密码错误"
          ? "密码错误，请重新输入！"
          : err.message === "Failed to fetch"
          ? "无法连接到服务器，请检查网络连接或联系管理员"
          : err.message === "Network Error"
          ? "网络错误，请稍后重试"
          : err.message || "登录失败，请稍后重试";

      showModal("登录失败", errorMessage, "error", () => {
        setModalVisible(false);
        form.resetFields();
      });
    }
  };

  return (
    <div className="login-page">
      <div className="downloadct">
        <div className="titlehead">
          <img src={personImg} alt="person" className="person-img" />
          <h2>用户登录</h2>
        </div>
        <Form
          form={form}
          name="login"
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ loginKey: "", password: "" }}
          style={{ width: "300px" }}
        >
          {/* 用户名 / 手机号输入框 */}
          <Form.Item
            name="loginKey"
            rules={[{ required: true, message: "请输入用户名或手机号" }]}
          >
            <div className="form-control">
              <input type="text" placeholder=" " required />
              <label>
                <span style={{ transitionDelay: "0ms" }}>用</span>
                <span style={{ transitionDelay: "50ms" }}>户</span>
                <span style={{ transitionDelay: "100ms" }}>名</span>
                <span style={{ transitionDelay: "150ms" }}>/</span>
                <span style={{ transitionDelay: "200ms" }}>手</span>
                <span style={{ transitionDelay: "250ms" }}>机</span>
                <span style={{ transitionDelay: "300ms" }}>号</span>
              </label>
            </div>
          </Form.Item>

          {/* 密码输入框 */}
          <Form.Item
            name="password"
            rules={[{ required: true, message: "请输入密码" }]}
          >
            <div className="form-control password-control">
              <input
                type={showPassword ? "text" : "password"}
                placeholder=" "
                required
              />
              <label>
                <span style={{ transitionDelay: "0ms" }}>密</span>
                <span style={{ transitionDelay: "50ms" }}>码</span>
              </label>
              <span
                className="toggle-visibility"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
              </span>
            </div>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              className="login-btn"
            >
              登录
            </Button>
            <Button
              type="link"
              htmlType="button"
              block
              className="register-btn"
              onClick={() => navigate("/register")}
            >
              去注册
            </Button>
          </Form.Item>
        </Form>
      </div>

      {/* 自定义弹窗 */}
      <CustomModal
        visible={modalVisible}
        title={modalConfig.title}
        content={modalConfig.content}
        type={modalConfig.type}
        onClose={() => setModalVisible(false)}
        onOk={modalConfig.onOk}
        okText="确定"
      />
    </div>
  );
};

export default Login;
