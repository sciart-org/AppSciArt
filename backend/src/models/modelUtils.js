export const notNull = (attributeName) => {
  return {
    foreignKey: {
      allowNull: false,
      name: attributeName
    }
  }
}

export const CREATION_ORDER = [['createdAt', 'ASC'], ['id', 'ASC']]
