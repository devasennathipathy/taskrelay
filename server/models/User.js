import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// One collection for the two real logins: teacher and parent.
// Students have no document of their own - they are the child of a parent
// (studentName + hashed studentPin live on the parent).
const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['teacher', 'parent'], required: true },
    studentName: { type: String, trim: true },
    studentPin: { type: String }, // bcrypt hash of the 4-digit PIN
    assignedTeacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};
userSchema.methods.matchPin = function (pin) {
  return this.studentPin ? bcrypt.compare(String(pin), this.studentPin) : false;
};

export default mongoose.model('User', userSchema);
