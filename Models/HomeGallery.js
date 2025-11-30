const { DataTypes } = require("sequelize");
const { sequelize } = require("../configs/db");
const joi = require("joi");

const HomeGallery = sequelize.define("HomeGallery", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [1, 200]
    }
  },
  imageUrl: {
    type: DataTypes.STRING(500),
    allowNull: false,
    validate: {
      notEmpty: true,
    }
  },
  publicId: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
}, {
  tableName: "HomeGallery",
  timestamps: true, 
});

// Validation function
function validateGalleryItem(obj) {
  const schema = joi.object({
    title: joi.string().required().min(1).max(200),
    imageUrl: joi.string().required(),
    publicId: joi.string().required()
  });
  return schema.validate(obj);
}

module.exports = {
  HomeGallery,
  validateGalleryItem
};