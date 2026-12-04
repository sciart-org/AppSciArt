import { DataTypes } from 'sequelize'
import { sequelize } from '../config/sequelize.js'
import { normalizeEmail } from './modelUtils.js'

export const EarlySignup = sequelize.define(
  'early_signups',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true
    },
    email: {
      type: DataTypes.STRING,
      set (email) {
        this.setDataValue('email', normalizeEmail(email))
      }
    },
    isProvider: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    }
  },
  {
    schema: 'profiles',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['email']
      }
    ]
  }
)
