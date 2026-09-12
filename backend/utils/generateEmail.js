const generateEmail = async (name, role, User) => {
  const cleanName = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]/g, "");

  const rolePrefix = role.toLowerCase();

  let email = `${cleanName}@school.com`;

  let exists = await User.findOne({ email });

  let counter = 1;

  while (exists) {
    email = `${cleanName}${counter}@school.com`;
    exists = await User.findOne({ email });
    counter++;
  }

  return email;
};

export default generateEmail;