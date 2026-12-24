import User from '../models/User.js'

const findById = (id, options = {}) => {
  const query = User.findById(id);

  if (options.session) {
    query.session(options.session);
  }

  return query;
};
const findByEmail=(email)=>
    User.findOne({email:email.toLowerCase().trim()})

const findByIdWithPassword = (id) =>
  User.findById(id).select('+password');

const findByUsername=(username)=>
    User.findOne({username:username.toLowerCase().trim()})

const findByEmailWithPassword=(email)=>
    User.findOne({email:email.toLowerCase().trim()}).select('+password')

const findByEmailOrUsername=(identifier)=>{
    const normalized=identifier.toLowerCase().trim()
    return User.findOne({
        $or:[{email:normalized},{username:normalized}]
    })
}

const existsByEmail=async(email)=>{
    const count=await User.countDocuments({
        email:email.toLowerCase().trim()
    })
    return count > 0
}

const existsByUsername = async (username) => {
  const count = await User.countDocuments({
    username: username.toLowerCase().trim(),
  });
  return count > 0;
};

const existsByPhoneNumber = async (phoneNumber) => {
  const count = await User.countDocuments({ phoneNumber });
  return count > 0;
};

const create=(data)=>User.create(data)

const save = (user) => user.save();
    
const updateById=(id,date)=>
    User.findByIdAndUpdate(id,date,{new: true, runValidators: true })

const updateLastLogin = (id) =>
  User.findByIdAndUpdate(
    id,
    { lastLoginAt: new Date() },
    { new: true, runValidators: true }
  );

const markEmailVerified = (id, options = {}) =>
  User.findByIdAndUpdate(
    id,
    { isEmailVerified: true, emailVerifiedAt: new Date() },
    { new: true, runValidators: true, ...options }
  );

const updatePassword = async (id, newPassword, options = {}) => {
  const query = User.findById(id);

  if (options.session) {
    query.session(options.session);
  }

  const user = await query;

  if (!user) return null;

  user.password = newPassword;

  await user.save(options.session ? { session: options.session } : {});

  return user;
};

const deactivate = (id) =>
  User.findByIdAndUpdate(id, { isActive: false }, { new: true, runValidators: true });

const deleteById = (id) => User.findByIdAndDelete(id);


export default {
 
  findById,
  findByEmail,
  findByUsername,
  findByEmailWithPassword,
  findByEmailOrUsername,
  existsByEmail,
  existsByUsername,
  existsByPhoneNumber,
  findByIdWithPassword,
  create,
  save,
  updateById,
  updateLastLogin,
  markEmailVerified,
  updatePassword,
  deactivate,
  
  deleteById,
};