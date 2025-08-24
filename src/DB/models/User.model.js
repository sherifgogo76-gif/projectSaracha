import mongoose from "mongoose";

export let genderEnum = { male: "male", female: "female" };
export let roleEnum = { user: "user", admin: "admin" };
export let providerEnum = { system: "system", google: "google" };

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      maxLength: [
        20,
        "first name max length char must be 20 and your value is  {VALUE}",
      ],
      minLength: 2,
    },
    lastName: {
      type: String,
      required: true,
      maxLength: [
        20,
        "first name max length char must be 20 and your value is  {VALUE}",
      ],
      minLength: 2,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: function () {
        return this.provider === providerEnum.system ? true : false;
      },
    },
    phone: {
      type: String,
      required: function () {
        return this.provider === providerEnum.system ? true : false;
      },
    },
    gender: {
      type: String,
      enum: {
        values: Object.values(genderEnum),
        message: `gender only allow ${Object.values(genderEnum)}`,
      },
      default: genderEnum.male,
    },
    provider: {
      type: String,
      enum: Object.values(providerEnum),
      default: providerEnum.system,
    },
    role: {
      type: String,
      enum: Object.values(roleEnum),
      default: roleEnum.user,
    },
    confirmEmailOtp: {
      type: String,
      required: function () {
        return this.provider === providerEnum.system ? true : false;
      },
    },
    otpCreatedAt: {
      type: Date,
      required: function () {
        return this.provider === providerEnum.system ? true : false;
      },
    },
    forgotPasswordOtp: String,
    picture: { secure_url: String, public_id: String },
    coverImages: [{ secure_url: String, public_id: String }],
    confirmEmail: Date,

    deletedAt: Date,
    deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    restoredAt: Date,
    restoredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    // logout from all devices
    changeCredentialsTime: Date,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

userSchema
  .virtual("fullName")
  .set(function (value) {
    const [firstName, lastName] = value?.split(" ") || [];
    this.set({ firstName, lastName });
  })
  .get(function () {
    return `${this.firstName} ${this.lastName}`;
  });

// relation with MessageModel
userSchema.virtual("messages", {
  localField: "_id",
  foreignField: "receiverId",
  ref: "Message",
});
export const UserModel =
  mongoose.models.User || mongoose.model("User", userSchema);

UserModel.syncIndexes();
