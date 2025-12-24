import React from "react";
import "./CustomModal.css";

const CustomModal = ({ 
  visible, 
  title, 
  content, 
  onClose, 
  onOk, 
  okText = "确定",
  type = "info" // info, success, error, warning
}) => {
  if (!visible) return null;

  const getIcon = () => {
    switch (type) {
      case "success":
        return "✅";
      case "error":
        return "❌";
      case "warning":
        return "⚠️";
      default:
        return "ℹ️";
    }
  };

  const getTitleColor = () => {
    switch (type) {
      case "success":
        return "#52c41a";
      case "error":
        return "#ff4d4f";
      case "warning":
        return "#faad14";
      default:
        return "#1890ff";
    }
  };

  return (
    <div className="custom-modal-overlay" onClick={onClose}>
      <div className="custom-modal" onClick={(e) => e.stopPropagation()}>
        <div className="custom-modal-header">
          <span className="modal-icon">{getIcon()}</span>
          <h3 className="modal-title" style={{ color: getTitleColor() }}>
            {title}
          </h3>
        </div>
        
        <div className="custom-modal-body">
          <p className="modal-content">{content}</p>
        </div>
        
        <div className="custom-modal-footer">
          <button 
            className="modal-ok-btn" 
            onClick={onOk || onClose}
            style={{ backgroundColor: getTitleColor() }}
          >
            {okText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomModal;

