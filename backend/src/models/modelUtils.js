export const notNull = (attributeName) => {
  return {
    foreignKey: {
      allowNull: false,
      name: attributeName
    }
  }
}

export const normalizeEmail = (email) => email.toLowerCase()

export const CREATION_ORDER = [['createdAt', 'ASC'], ['id', 'ASC']]
