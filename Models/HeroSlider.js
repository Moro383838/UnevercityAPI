const { DataTypes } = require("sequelize");
const { sequelize } = require("../configs/db");
const joi = require("joi");


const HeroSlider = sequelize.define(
  "HeroSlider",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    image: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
      validate: {
        notEmpty: true,
        len: [1, 200]
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    url: {
      type: DataTypes.STRING(500),
      allowNull: true,
      validate: {
        isUrl: {
          msg: "Must be a valid URL",
          require_protocol: true
        }
      }
    },
    active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  },
  {
    tableName: "HeroSliders",
    timestamps: true,
  }
);


function validateHeroSlider(obj) {
  const HeroSliderSchema = joi.object({
    image: joi.string().allow(null, ""),
    title: joi.string().required().min(1).max(200),
    description: joi.string().allow(null, ""),
    url: joi.string().uri().allow(null, ""),
    active: joi.boolean(),
  });
  return HeroSliderSchema.validate(obj);
}

module.exports = { HeroSlider, validateHeroSlider };