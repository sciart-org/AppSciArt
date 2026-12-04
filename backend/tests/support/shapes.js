export const fieldsOutsideAllowed = (item, allowed) =>
  Object.keys(item).filter((key) => !allowed.includes(key))
