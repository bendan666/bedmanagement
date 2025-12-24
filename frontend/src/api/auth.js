
// 登录接口
// src/api/auth.js
// src/api/auth.js
export const loginAPI = async ({ loginKey, password }) => {
  try {
    const response = await fetch("http://localhost:8080/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ loginKey, password }), // 改成 loginKey
    });

    const result = await response.json();

    if (response.ok && result.success) {
      console.log(`✅ 登录成功：${result.data.username}（角色：${result.data.role}）`);
      return result;
    } else {
      throw new Error(result.message || "登录失败");
    }
  } catch (err) {
    console.error("❌ 登录错误：", err);
    throw err;
  }
};



// 注册接口
export const registerAPI = async ({ username, password, phone, role }) => {
  try {
    // 把 role 改成 authCode 传给后端
    const response = await fetch("http://localhost:8080/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username,
        password,
        phone, // ✅ 新增手机号字段
        authCode: role, // 前端 role 实际上传给后端的 authCode
      }),
    });

    const result = await response.json();

    if (response.ok && result.success) {
      console.log("🆕 注册成功：", result.data);
      return result;
    } else {
      throw new Error(result.message || "注册失败");
    }
  } catch (err) {
    console.error("❌ 注册错误：", err);
    throw err;
  }
};

