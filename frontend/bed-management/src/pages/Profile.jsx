import React, { useEffect, useState, useMemo } from "react";
import {
  getProfileAPI,
  updateBasicInfoAPI,
  submitProfileForReviewAPI,
  getProfileReviewAPI,
} from "../api/profile";
import { getHospitalListAPI } from "../api/hospital";
import useUserStore from "../store/useUserStore";
import { Spin, Card, message, Input, Button, Divider, Select } from "antd";
import { EditOutlined, SaveOutlined, CloseOutlined } from "@ant-design/icons";
import "./Profile.css";

const { Option } = Select;

const Profile = () => {
  const { user } = useUserStore();
  const [profile, setProfile] = useState(null); // 原始数据
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({}); // 页面显示/编辑

  // 审核数据
  const [pendingReview, setPendingReview] = useState(null);
  const [isReviewing, setIsReviewing] = useState(false);

  // 医院数据
  const [hospitalData, setHospitalData] = useState([]);
  const [deptOptions, setDeptOptions] = useState([]);
  const [positionOptions, setPositionOptions] = useState([]);

  // 职位映射
  const positionMap = useMemo(
    () => ({
      信息科: [
        "信息科主任",
        "信息管理员",
        "系统维护工程师",
        "网络工程师",
        "数据维护师",
      ],
      内科: [
        "科室主任",
        "主任医师",
        "副主任医师",
        "主治医生",
        "住院医师",
        "教授",
        "副教授",
        "护士长",
        "护士",
        "医助",
      ],
      外科: [
        "教授",
        "副教授",
        "科室主任",
        "主任医师",
        "副主任医师",
        "主治医生",
        "住院医师",
        "主刀医师",
        "麻醉师",
        "手术助理",
        "护士长",
        "护士",
      ],
      心内科: [
        "教授",
        "科室主任",
        "主任医师",
        "副主任医师",
        "主治医生",
        "住院医师",
        "心脏技师",
        "超声医师",
        "护士长",
        "护士",
      ],
      影像科: [
        "科室主任",
        "主任医师",
        "副主任医师",
        "放射技师",
        "影像医师",
        "核磁技师",
        "CT技师",
        "B超医生",
      ],
      财务科: [
        "科室主任",
        "财务主管",
        "会计",
        "出纳",
        "审计员",
        "财务分析师",
        "预算专员",
      ],
      儿科: [
        "教授",
        "副教授",
        "科室主任",
        "主任医师",
        "副主任医师",
        "主治医生",
        "住院医师",
        "儿科专家",
        "护士长",
        "护士",
        "医助",
      ],
      妇产科: [
        "教授",
        "科室主任",
        "主任医师",
        "副主任医师",
        "主治医生",
        "住院医师",
        "助产士",
        "护士长",
        "护士",
        "医助",
      ],
      骨科: [
        "教授",
        "科室主任",
        "主任医师",
        "副主任医师",
        "主治医生",
        "住院医师",
        "物理治疗师",
        "康复治疗师",
        "护士长",
        "护士",
      ],
      急诊科: [
        "科室主任",
        "主任医师",
        "副主任医师",
        "主治医生",
        "急诊医师",
        "急诊护士长",
        "护士",
        "急诊医助",
      ],
      口腔科: [
        "教授",
        "科室主任",
        "主任医师",
        "副主任医师",
        "主治医生",
        "牙科医生",
        "牙科助理",
        "护士",
      ],
      检验科: [
        "科室主任",
        "副主任",
        "检验技师",
        "检验医师",
        "实验室助理",
        "化验员",
      ],
      药剂科: [
        "科室主任",
        "副主任",
        "药剂师",
        "主管药师",
        "药师助理",
        "药房管理员",
      ],
      康复科: [
        "教授",
        "科室主任",
        "主任医师",
        "副主任医师",
        "康复医师",
        "物理治疗师",
        "康复治疗师",
        "康复护士",
      ],
      麻醉科: [
        "科室主任",
        "主任医师",
        "副主任医师",
        "麻醉师",
        "麻醉助理",
        "护士",
      ],
      眼科: [
        "教授",
        "科室主任",
        "主任医师",
        "副主任医师",
        "主治医生",
        "住院医师",
        "视光师",
        "护士",
      ],
      耳鼻喉科: [
        "教授",
        "科室主任",
        "主任医师",
        "副主任医师",
        "主治医生",
        "听力技师",
        "护士",
      ],
      皮肤科: [
        "教授",
        "科室主任",
        "主任医师",
        "副主任医师",
        "主治医生",
        "皮肤治疗师",
        "护士",
      ],
      感染科: [
        "科室主任",
        "主任医师",
        "副主任医师",
        "主治医生",
        "防控专员",
        "护士",
      ],
      重症医学科: [
        "教授",
        "科室主任",
        "主任医师",
        "副主任医师",
        "ICU医生",
        "ICU护士",
        "麻醉师",
      ],
      放射科: [
        "科室主任",
        "主任医师",
        "副主任医师",
        "放射技师",
        "影像分析师",
        "护士",
      ],
      病理科: [
        "科室主任",
        "主任医师",
        "副主任医师",
        "病理技师",
        "检验医师",
        "实验助理",
      ],
      其他: [
        "普通职员",
        "实习医生",
        "研究员",
        "教授",
        "副教授",
        "院长",
        "副院长",
      ],
    }),
    []
  );

  /** 拉取医院列表 */
  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const res = await getHospitalListAPI();
        console.log("hs", res);
        if (Array.isArray(res)) {
          const grouped = {};
          res.forEach((item) => {
            const name = item.hospitalName || "未知医院";
            const dept = item.department || "未知科室";
            if (!grouped[name]) grouped[name] = [];
            grouped[name].push(dept);
          });
          const normalized = Object.entries(grouped).map(([name, depts]) => ({
            id: name,
            name,
            departments: [...new Set(depts)],
          }));
          setHospitalData(normalized);
        } else {
          setHospitalData([]);
        }
      } catch (err) {
        console.error(err);
        message.error("获取医院列表失败");
        setHospitalData([]);
      }
    };
    fetchHospitals();
  }, []);

  /** 获取个人信息 + 待审核信息 */
  useEffect(() => {
    const fetchProfileAndReview = async () => {
      setLoading(true);
      try {
        if (!user?.username) {
          message.error("未登录，请先登录！");
          setLoading(false);
          return;
        }

        // 获取原始 profile
        const res = await getProfileAPI(user.username, user.accessLevel);

        console.log("res", res);
        if (!res) {
          message.error("未找到个人信息");
          setLoading(false);
          return;
        }
        setProfile(res);
        setFormData({
          ...res,
          gender: res.gender === "女" ? "女" : res.gender === "男" ? "男" : "",
        });

        // 设置下拉选项
        if (res.hospital) {
          const found = hospitalData.find((h) => h.name === res.hospital);
          if (found) setDeptOptions(found.departments);
        }
        if (res.department) {
          const mapped = positionMap[res.department] ?? ["普通职员"];
          setPositionOptions(mapped);
        }

        // 获取待审核信息
        const reviewRes = await getProfileReviewAPI(
          user.originalUsername || user.username
        );
        if (reviewRes && reviewRes.success && reviewRes.data) {
          const reviewData = reviewRes.data;
          setPendingReview(reviewData);

          if (reviewData.status === "PENDING") {
            setIsReviewing(true);
            setFormData((prev) => ({ ...prev, ...reviewData.changes }));
          } else {
            setIsReviewing(false);
            setFormData(res); // 拒绝或通过显示原始信息
          }
        } else {
          setPendingReview(null);
          setIsReviewing(false);
        }
      } catch (err) {
        console.error(err);
        message.error("加载个人信息失败");
      } finally {
        setLoading(false);
      }
    };

    fetchProfileAndReview();
  }, [user, hospitalData, positionMap]);

  const isEmployee = profile?.accessLevel !== 5;

  /** 判断某字段是否处于待审核 */
  const isFieldPending = (key) => {
    if (!isReviewing || !pendingReview || !profile) return false;
    const newVal = pendingReview?.changes?.[key];
    const origVal = profile[key];
    if (typeof newVal === "undefined") return false;
    const norm = (v) =>
      v === null || typeof v === "undefined" ? "" : String(v);
    return norm(newVal) !== norm(origVal);
  };

  const handleHospitalChange = (hospitalName) => {
    setFormData((prev) => ({
      ...prev,
      hospital: hospitalName,
      department: "",
      position: "",
    }));
    const found = hospitalData.find((h) => h.name === hospitalName);
    setDeptOptions(found ? [...new Set(found.departments)] : []);
    setPositionOptions([]);
  };

  const handleDepartmentChange = (deptName) => {
    setFormData((prev) => ({
      ...prev,
      department: deptName,
      position: "",
    }));
    const mapped = positionMap[deptName] ?? ["普通职员"];
    setPositionOptions(mapped);
  };

  const handleChange = (key, value) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  /** 保存/提交 */
  const handleSave = async () => {
    if (pendingReview?.status === "PENDING") {
      message.warning("已有待审核信息，请等待管理员审核后再修改。");
      return;
    }

    try {
      const basicFields = ["name", "age", "gender", "skill"];
      const importantFields = [
        "username",
        "phone",
        "hospital",
        "department",
        "position",
      ];

      const basicChanged = basicFields.some(
        (key) => formData[key] !== profile[key]
      );
      const importantChanged = importantFields.some(
        (key) => formData[key] !== profile[key]
      );

      // 1️⃣ 先更新本地 profile 显示
      setProfile((prev) => ({
        ...prev,
        ...formData,
      }));

      // 更新基础信息
      if (basicChanged) {
        await updateBasicInfoAPI(profile.username, {
          name: formData.name,
          age: formData.age,
          gender: formData.gender,
          skill: formData.skill,
        });
        message.success("基础信息已更新");

        useUserStore.getState().updateUser({
          name: formData.name,
          age: formData.age,
          gender: formData.gender,
          skill: formData.skill,
        });
      }

      // 提交重要信息审核
      if (importantChanged) {
        console.log("name", user.username);
        const reviewPayload = {
          ...formData,
          original_username: user.username, // 使用原始用户名
        };

        const res = await submitProfileForReviewAPI(reviewPayload);
        if (res.success) {
          message.success("重要信息已提交管理员审核");
          setIsReviewing(true);

          // 异步拉取最新审核数据
          const reviewRes = await getProfileReviewAPI(user.username); // 使用原始用户名
          if (reviewRes.success && reviewRes.data) {
            setPendingReview(reviewRes.data);
            if (reviewRes.data.status === "PENDING") {
              setFormData((prev) => ({ ...prev, ...reviewRes.data.changes }));
            }
          }
        } else {
          message.error(res.message || "提交审核失败");
        }
      }

      if (!basicChanged && !importantChanged) {
        message.info("未修改任何信息");
      }

      setEditing(false);
    } catch (err) {
      console.error(err);
      message.error("保存失败，请重试");
    }
  };

  if (loading)
    return (
      <div className="profile-loading">
        <Spin tip="加载中..." />
      </div>
    );

  if (!profile) return <div className="profile-empty">未找到个人信息</div>;

  return (
    <div className="profile-container">
      <Card
        title="个人信息"
        className="profile-card"
        extra={
          editing ? (
            <div className="btn-group">
              <Button
                icon={<SaveOutlined />}
                type="primary"
                onClick={handleSave}
              >
                保存
              </Button>
              <Button
                icon={<CloseOutlined />}
                onClick={() => setEditing(false)}
              >
                取消
              </Button>
            </div>
          ) : (
            <Button icon={<EditOutlined />} onClick={() => setEditing(true)}>
              编辑
            </Button>
          )
        }
      >
        {/* 基本信息 */}
        <div className="section basic-section">
          <h3>🟢 基本信息（无需审核）</h3>
          <Divider />
          <div className="info-row">
            <b>姓名：</b>
            {editing ? (
              <Input
                value={formData.name || ""}
                onChange={(e) => handleChange("name", e.target.value)}
              />
            ) : (
              formData.name || "未填写"
            )}
          </div>
          <div className="info-row">
            <b>年龄：</b>
            {editing ? (
              <Input
                type="number"
                value={formData.age || ""}
                onChange={(e) => handleChange("age", e.target.value)}
              />
            ) : (
              formData.age || "未填写"
            )}
          </div>
          <div className="info-row">
            <b>性别：</b>
            {editing ? (
              <Select
                value={formData.gender || ""}
                onChange={(value) => handleChange("gender", value)}
                style={{ width: 120 }}
                placeholder="请选择性别"
              >
                <Select.Option value="男">男</Select.Option>
                <Select.Option value="女">女</Select.Option>
              </Select>
            ) : (
              formData.gender || "未填写"
            )}
          </div>

          {/* 新增 skill */}
          {isEmployee && (
            <div className="info-row">
              <b>擅长领域</b>
              {editing ? (
                <Input.TextArea
                  value={formData.skill || ""}
                  onChange={(e) => handleChange("skill", e.target.value)}
                  rows={3}
                  placeholder="请输入特长"
                />
              ) : (
                <div className="skill-content">
                  {formData.skill || "未填写"}
                </div>
              )}
            </div>
          )}

          <div className="info-row">
            <b>角色：</b> {profile.role}
          </div>
          <div className="info-row">
            <b>权限类型：</b> {profile.accessDescription}
          </div>
          <div className="info-row">
            <b>审核状态：</b>
            {pendingReview ? (
              pendingReview.status === "PENDING" ? (
                <span className="review-tag">审核中</span>
              ) : pendingReview.status === "APPROVED" ? (
                <span className="success-tag">
                  审核成功&nbsp;
                  <span className="sinal">(审核成功后建议重新登陆)</span>
                </span>
              ) : pendingReview.status === "REJECTED" ? (
                <span className="reject-tag">审核拒绝</span>
              ) : (
                <span>未知状态</span>
              )
            ) : (
              <span>暂无</span>
            )}
          </div>
          {pendingReview?.status === "REJECTED" &&
            pendingReview?.changes?.reason && (
              <div className="info-row reject-reason-box">
                <b>拒绝原因：</b>
                <span>{pendingReview.changes.reason}</span>
              </div>
            )}
          {pendingReview?.status === "REJECTED" && (
            <div className="info-row reject-tip">
              <i>您可以修改信息后重新提交审核。</i>
            </div>
          )}
        </div>

        <div className="sign">*请补齐完整的信息再进行提交*</div>

        {/* 重要信息 */}
        <div className="section important-section">
          <h3>🟠 重要信息（需审核）</h3>
          <Divider />
          <div className="info-row">
            <b>用户名：</b>
            {editing && pendingReview?.status !== "PENDING" ? (
              <Input
                value={formData.username || ""}
                onChange={(e) => handleChange("username", e.target.value)}
              />
            ) : (
              <>
                {formData.username || "未填写"}
                {isFieldPending("username") && (
                  <span className="review-tag">（审核中）</span>
                )}
              </>
            )}
          </div>
          <div className="info-row">
            <b>手机号：</b>
            {editing && pendingReview?.status !== "PENDING" ? (
              <Input
                value={formData.phone || ""}
                onChange={(e) => handleChange("phone", e.target.value)}
              />
            ) : (
              <>
                {formData.phone || "未填写"}
                {isFieldPending("phone") && (
                  <span className="review-tag">（审核中）</span>
                )}
              </>
            )}
          </div>

          {isEmployee ? (
            <>
              <div className="info-row">
                <b>所属医院：</b>
                {editing && pendingReview?.status !== "PENDING" ? (
                  <Select
                    style={{ width: 220 }}
                    placeholder="请选择医院"
                    value={formData.hospital || undefined}
                    onChange={handleHospitalChange}
                    showSearch
                    optionFilterProp="children"
                  >
                    {hospitalData.map((h) => (
                      <Option key={h.id} value={h.name}>
                        {h.name}
                      </Option>
                    ))}
                  </Select>
                ) : (
                  <>
                    {formData.hospital || "未填写"}
                    {isFieldPending("hospital") && (
                      <span className="review-tag">（审核中）</span>
                    )}
                  </>
                )}
              </div>
              <div className="info-row">
                <b>科室：</b>
                {editing && pendingReview?.status !== "PENDING" ? (
                  <Select
                    style={{ width: 220 }}
                    placeholder={
                      formData.hospital ? "请选择科室" : "请先选择医院"
                    }
                    value={formData.department || undefined}
                    onChange={handleDepartmentChange}
                    disabled={!formData.hospital}
                  >
                    {deptOptions.map((d) => (
                      <Option key={d} value={d}>
                        {d}
                      </Option>
                    ))}
                  </Select>
                ) : (
                  <>
                    {formData.department || "未填写"}
                    {isFieldPending("department") && (
                      <span className="review-tag">（审核中）</span>
                    )}
                  </>
                )}
              </div>
              <div className="info-row">
                <b>职位：</b>
                {editing && pendingReview?.status !== "PENDING" ? (
                  <Select
                    style={{ width: 220 }}
                    placeholder={
                      formData.department ? "请选择职位" : "请先选择科室"
                    }
                    value={formData.position || undefined}
                    onChange={(val) => handleChange("position", val)}
                    disabled={!formData.department}
                  >
                    {positionOptions.map((p) => (
                      <Option key={p} value={p}>
                        {p}
                      </Option>
                    ))}
                  </Select>
                ) : (
                  <>
                    {formData.position || "未填写"}
                    {isFieldPending("position") && (
                      <span className="review-tag">（审核中）</span>
                    )}
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="info-row gray">
                <b>所属医院：</b>暂无
              </div>
              <div className="info-row gray">
                <b>科室：</b>暂无
              </div>
              <div className="info-row gray">
                <b>房间号：</b>暂无
              </div>
              <div className="info-row gray">
                <b>床位号：</b>暂无
              </div>
            </>
          )}
        </div>
      </Card>
    </div>
  );
};

export default Profile;
