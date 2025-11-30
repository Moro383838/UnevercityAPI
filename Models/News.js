const { DataTypes } = require("sequelize");
const { sequelize } = require("../configs/db");
const joi = require("joi");

const News = sequelize.define(
  "News",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    title: {
      type: DataTypes.STRING(300),
      allowNull: false,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    image: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    author: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    publishDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    tags: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },
    viewsCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    featured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    // Add authorId foreign key for relationship with User
    authorId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: "Users",
        key: "id",
      },
      onDelete: "SET NULL",
      onUpdate: "CASCADE",
    },
    // Add likes array to track which users liked the news
    likes: {
      type: DataTypes.JSONB,
      defaultValue: [],
    },
    // Add likes count for easier querying
    likesCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    tableName: "News",
    timestamps: true,
  }
);

// Define associations
News.associate = function(models) {
  // A news article belongs to a user (author)
  News.belongsTo(models.User, {
    foreignKey: "authorId",
    as: "author",
  });
};

function validateNews(obj) {
  const schema = joi.object({
    title: joi.string().required(),
    content: joi.string().required(),
    image: joi.string().allow(null, ""),
    author: joi.string().allow(null, ""),
    publishDate: joi.date(),
    category: joi.string().allow(null, ""),
    tags: joi.array().items(joi.string()),
    viewsCount: joi.number(),
    featured: joi.boolean(),
    active: joi.boolean(),
    authorId: joi.number().integer().positive(),
  });
  return schema.validate(obj);
}

// Function to toggle like status for a user on a news article
News.prototype.toggleLike = function(userId) {
  // Check if userId is already in the likes array
  const index = this.likes.indexOf(userId);
  
  if (index > -1) {
    // User already liked, so unlike
    this.likes.splice(index, 1);
  } else {
    // User hasn't liked yet, so like
    this.likes.push(userId);
  }
  
  // Update likes count
  this.likesCount = this.likes.length;
  
  // Return the updated likes array and count
  return {
    likes: this.likes,
    likesCount: this.likesCount
  };
};

module.exports = { News, validateNews };