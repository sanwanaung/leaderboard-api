export const createUniqueName = ({ name }: { name: string }) => {
  const uniqueNumber = generateRandomNumber(100, 999);
  return `${name.toLocaleLowerCase().trim().replace(/ /g, "")}_${uniqueNumber}`;
};

export const generateRandomNumber = (min: number, max: number) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};
