
export const randomFloatBetween = (min: number, max: number) => {
  const ratio = Math.random()
  return (max - min) * ratio + min
}

export const randomIntInclusiveBetween = (min: number, max: number) => {
  return Math.floor(randomFloatBetween(min, max + 1))
}
