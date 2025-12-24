export const getHospitalListAPI = async () => {
  try {
    const response = await fetch("http://localhost:8080/api/hospitals", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const result = await response.json();

    if (response.ok && result.success) {
      return result.data; // ✅ 返回医院数组
    } else {
      throw new Error(result.message || "获取医院列表失败");
    }
  } catch (err) {
    console.error("❌ 获取医院列表出错：", err);
    throw err;
  }
};
