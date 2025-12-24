export const getEmployeeListAPI = async () => {
  try {
    const res = await fetch("http://localhost:8080/api/employees", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    const result = await res.json();
    console.log(result);
    if (res.ok) {
      return result.data || [];
    } else {
      throw new Error(result.message || "获取员工失败");
    }
  } catch (err) {
    console.error("❌ 获取员工信息出错：", err);
    throw err;
  }
};

export const getUserListAPI = async () => {
  try {
    const res = await fetch("http://localhost:8080/api/users", {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    const result = await res.json();
    if (res.ok) {
      return result.data || [];
    } else {
      throw new Error(result.message || "获取用户失败");
    }
  } catch (err) {
    console.error("❌ 获取普通用户信息出错：", err);
    throw err;
  }
};
