import React, { useEffect, useState } from "react";
import { Form, Button, message } from "antd";
import { useNavigate } from "react-router-dom";
import { EyeOutlined, EyeInvisibleOutlined } from "@ant-design/icons";
import { registerAPI } from "../api/auth";
import registerImg from "../assets/注册.png";
import "./Register.css";
import "antd/dist/reset.css";

export default function Register() {
  const [form] = Form.useForm(); // ✅ 声明表单实例
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // 每次进入页面时重置输入框
  useEffect(() => {
    form.resetFields();
  }, [form]);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const onFinish = async (values) => {
    try {
      await registerAPI(values);
      message.success("注册成功，请登录");
      navigate("/login");
    } catch (err) {
      message.error(err.message || "注册失败");
    }
  };

  return (
    <div className="register-page">
      <div className="downloadct">
        <div className="titlehead">
          <img src={registerImg} alt="person" className="person-img" />
          <h2>用户注册</h2>
        </div>

        <Form
          form={form} // ✅ 绑定 form
          name="register"
          layout="vertical"
          onFinish={onFinish}
          style={{ width: "300px" }}
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: "请输入用户名" }]}
          >
            <div className="form-control">
              <input type="text" placeholder=" " required />
              <label>
                <span style={{ transitionDelay: "0ms" }}>用</span>
                <span style={{ transitionDelay: "50ms" }}>户</span>
                <span style={{ transitionDelay: "100ms" }}>名</span>
              </label>
            </div>
          </Form.Item>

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
                onClick={togglePasswordVisibility}
              >
                {showPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
              </span>
            </div>
          </Form.Item>

          <Form.Item
            name="confirm"
            dependencies={["password"]}
            rules={[
              { required: true, message: "请确认密码" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("两次密码不一致"));
                },
              }),
            ]}
          >
            <div className="form-control password-control">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder=" "
                required
              />
              <label>
                <span style={{ transitionDelay: "0ms" }}>确</span>
                <span style={{ transitionDelay: "50ms" }}>认</span>
                <span style={{ transitionDelay: "100ms" }}>密</span>
                <span style={{ transitionDelay: "150ms" }}>码</span>
              </label>
              <span
                className="toggle-visibility"
                onClick={toggleConfirmPasswordVisibility}
              >
                {showConfirmPassword ? (
                  <EyeOutlined />
                ) : (
                  <EyeInvisibleOutlined />
                )}
              </span>
            </div>
          </Form.Item>
          {/* 手机号 */}
          <Form.Item
            name="phone"
            rules={[
              { required: true, message: "请输入手机号" },
              {
                pattern: /^1[3-9]\d{9}$/,
                message: "请输入有效的手机号",
              },
            ]}
          >
            <div className="form-control">
              <input type="tel" placeholder=" " required />
              <label>
                <span style={{ transitionDelay: "0ms" }}>请</span>
                <span style={{ transitionDelay: "50ms" }}>输</span>
                <span style={{ transitionDelay: "100ms" }}>入</span>
                <span style={{ transitionDelay: "150ms" }}>手</span>
                <span style={{ transitionDelay: "200ms" }}>机</span>
                <span style={{ transitionDelay: "250ms" }}>号</span>
                <span style={{ transitionDelay: "300ms" }}>码</span>
              </label>
            </div>
          </Form.Item>
          <Form.Item name="role" rules={[{ message: "请输入角色认证码" }]}>
            <div className="form-control">
              <input type="text" placeholder=" " />
              <label>
                <span style={{ transitionDelay: "0ms" }}>角</span>
                <span style={{ transitionDelay: "50ms" }}>色</span>
                <span style={{ transitionDelay: "100ms" }}>认</span>
                <span style={{ transitionDelay: "150ms" }}>证</span>
                <span style={{ transitionDelay: "200ms" }}>（</span>
                <span style={{ transitionDelay: "250ms" }}>可</span>
                <span style={{ transitionDelay: "300ms" }}>选</span>
                <span style={{ transitionDelay: "350ms" }}>）</span>
              </label>
            </div>
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              className="login-btn"
            >
              注册
            </Button>
            <Button
              type="link"
              htmlType="button"
              block
              className="register-btn"
              onClick={() => navigate("/login")}
            >
              去登录
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
}
