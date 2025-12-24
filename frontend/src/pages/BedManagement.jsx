import React, { useEffect, useState } from "react";
import { Card, Row, Col, Select, Spin, Button, Modal, message } from "antd";
import { getBedsAPI, updateBedStatusAPI } from "../api/bed";
import "./BedManagement.css";

const { Option } = Select;

const bedTypeMap = {
  standard: "标准间",
  single: "单人间",
  double: "双人间",
  vip: "VIP/高级床位",
  icu: "重症监护床位",
  maternity: "产科床位",
  pediatric: "儿科床位",
};

const bedTagMap = {
  window: "靠窗",
  aisle: "靠走道",
  highFloor: "高楼层",
  lowFloor: "低楼层",
  nearElevator: "靠近电梯",
  oxygen: "带氧气接口",
  nearNurse: "靠近护士站",
  balcony: "带阳台/景观窗",
  quietZone: "安静区域",
  accessible: "无障碍床位",
};

const statuses = ["空闲中", "占用中", "维修中", "清洁中"];

export default function BedManagement() {
  const [beds, setBeds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [buildingFilter, setBuildingFilter] = useState(null);
  const [floorFilter, setFloorFilter] = useState(null);
  const [roomFilter, setRoomFilter] = useState(null);
  const [tagFilter, setTagFilter] = useState([]);
  const [statusFilter, setStatusFilter] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [currentBed, setCurrentBed] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("");

  useEffect(() => {
    fetchBeds();
  }, []);

  const fetchBeds = async () => {
    setLoading(true);
    try {
      const res = await getBedsAPI();
      res.sort((a, b) => {
        if (a.building !== b.building)
          return a.building.localeCompare(b.building);
        if (a.floor !== b.floor) return a.floor - b.floor;
        if (a.roomNumber !== b.roomNumber)
          return a.roomNumber.localeCompare(b.roomNumber);
        return a.bedNumber.localeCompare(b.bedNumber);
      });
      setBeds(res);
    } catch (e) {
      console.error(e);
      message.error("获取床位数据失败：" + e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (bed) => {
    setCurrentBed(bed);
    setSelectedStatus(bed.status);
    setModalVisible(true);
  };

  const handleUpdateStatus = async () => {
    try {
      await updateBedStatusAPI(currentBed.id, selectedStatus);
      message.success("状态更新成功");
      setModalVisible(false);
      fetchBeds();
    } catch (e) {
      message.error("状态更新失败：" + e.message);
    }
  };

  const formatTags = (tag) =>
    Array.isArray(tag) ? tag : tag ? tag.split(",") : [];

  const filteredBeds = beds.filter((b) => {
    const tags = formatTags(b.tag);
    return (
      (!buildingFilter || b.building === buildingFilter) &&
      (!floorFilter || b.floor.toString() === floorFilter) &&
      (!roomFilter || b.roomNumber.toString() === roomFilter) &&
      (tagFilter.length === 0 || tagFilter.every((t) => tags.includes(t))) &&
      (!statusFilter || b.status === statusFilter)
    );
  });

  const buildings = Array.from(new Set(beds.map((b) => b.building)));
  const floors = Array.from(new Set(beds.map((b) => b.floor)));
  const rooms = Array.from(new Set(beds.map((b) => b.roomNumber)));
  const allTags = Array.from(new Set(beds.flatMap((b) => formatTags(b.tag))));

  const statusClassMap = {
    空闲中: "empty",
    占用中: "occupied",
    维修中: "repair",
    清洁中: "clean",
  };

  return (
    <div className="bed-management-container">
      <h2>床位管理</h2>

      <div className="filter-container">
        <Select
          style={{ width: 120 }}
          allowClear
          showSearch
          placeholder="楼栋"
          value={buildingFilter}
          onChange={setBuildingFilter}
          optionFilterProp="children"
        >
          {buildings.map((b) => (
            <Option key={b} value={b}>
              {b}
            </Option>
          ))}
        </Select>

        <Select
          style={{ width: 120 }}
          allowClear
          showSearch
          placeholder="楼层"
          value={floorFilter}
          onChange={setFloorFilter}
          optionFilterProp="children"
        >
          {floors.map((f) => (
            <Option key={f} value={f.toString()}>
              {f}
            </Option>
          ))}
        </Select>

        <Select
          style={{ width: 120 }}
          allowClear
          showSearch
          placeholder="房间号"
          value={roomFilter}
          onChange={setRoomFilter}
          optionFilterProp="children"
        >
          {rooms.map((r) => (
            <Option key={r} value={r.toString()}>
              {r}
            </Option>
          ))}
        </Select>

        <Select
          style={{ width: 150 }}
          allowClear
          mode="multiple"
          placeholder="标签"
          value={tagFilter}
          onChange={setTagFilter}
        >
          {allTags.map((t) => (
            <Option key={t} value={t}>
              {bedTagMap[t] || t}
            </Option>
          ))}
        </Select>

        <Select
          style={{ width: 120 }}
          allowClear
          showSearch
          placeholder="状态"
          value={statusFilter}
          onChange={setStatusFilter}
          optionFilterProp="children"
        >
          {statuses.map((s) => (
            <Option key={s} value={s}>
              {s}
            </Option>
          ))}
        </Select>
      </div>

      {loading ? (
        <Spin tip="加载中..." />
      ) : (
        <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
          {filteredBeds.map((bed) => {
            const tags = formatTags(bed.tag);
            return (
              <Col key={bed.id} xs={24} sm={12} md={8} lg={6}>
                <Card
                  title={`${bed.roomNumber}-${bed.bedNumber}`}
                  bordered
                  className={`bed-card ${bed.status
                    .replace("中", "")
                    .toLowerCase()}`}
                  extra={
                    <Button
                      size="small"
                      type="primary"
                      onClick={() => handleOpenModal(bed)}
                    >
                      修改状态
                    </Button>
                  }
                >
                  <p>
                    <strong>楼栋：</strong> {bed.building}
                  </p>
                  <p>
                    <strong>楼层：</strong> {bed.floor}
                  </p>
                  <p>
                    <strong>床位类型：</strong>{" "}
                    {bedTypeMap[bed.bedType] || bed.bedType}
                  </p>
                  <p>
                    <strong>标签：</strong>
                    <span className="tags-container">
                      {tags.length
                        ? tags.map((t) => (
                            <span key={t}>{bedTagMap[t] || t}</span>
                          ))
                        : "无"}
                    </span>
                  </p>
                  <p>
                    <strong>状态：</strong>
                    <span
                      className={`status-text ${
                        statusClassMap[bed.status] || ""
                      }`}
                    >
                      {bed.status}
                    </span>
                  </p>
                  <p>
                    <strong>价格/晚：</strong> {bed.price} 元
                  </p>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}

      <Modal
        title={`修改床位状态: ${currentBed?.roomNumber}-${currentBed?.bedNumber}`}
        open={modalVisible}
        onOk={handleUpdateStatus}
        onCancel={() => setModalVisible(false)}
        okText="确认"
        cancelText="取消"
      >
        <Select
          style={{ width: "100%" }}
          value={selectedStatus}
          onChange={setSelectedStatus}
        >
          {statuses.map((s) => (
            <Option key={s} value={s}>
              {s}
            </Option>
          ))}
        </Select>
      </Modal>
    </div>
  );
}
