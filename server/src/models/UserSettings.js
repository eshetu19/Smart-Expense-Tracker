import mongoose from 'mongoose';
import {
  LANGUAGES,
  DATE_FORMATS,
  TIME_FORMATS,
  THEMES,
  FIRST_DAY_OF_WEEK,
  EXPORT_FORMATS,
  TRANSACTION_TYPES,
  DEFAULTS,
} from '../config/constants.js'

const userSettingsSchema = new mongoose.Schema(
  {
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true,
        index: true
    },
    preferredCurrency:{
        type:String,
        default: DEFAULTS.CURRENCY,
        uppercase:true,
        trim:true,
        minlength:3,
        maxlength:3,
        match: [/^[A-Z]{3}$/, 'Currency must be a 3-letter uppercase code']
    },
    language:{
        type:String,
        enum: Object.values(LANGUAGES),
        default: DEFAULTS.LANGUAGE,
    },
    timezone:{
        type:String,
        default: DEFAULTS.TIMEZONE,
        trim:true,
    },
    dateFormat:{
        type:String,
        enum: Object.values(DATE_FORMATS),
        default: DEFAULTS.DATE_FORMAT,
    },
    timeFormat:{
        type:String,
        enum: Object.values(TIME_FORMATS),
        default: DEFAULTS.TIME_FORMAT,
    },
    theme:{
        type:String,
        enum: Object.values(THEMES),
        default: DEFAULTS.THEME,
    },
    defaultAccountId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        default: null,
    },
    defaultTransactionType:{
        type:String,
        enum: Object.values(TRANSACTION_TYPES),
        default: TRANSACTION_TYPES.EXPENSE,

    },
    defaultExportFormat:{
        type:String,
        enum: Object.values(EXPORT_FORMATS),
        default: DEFAULTS.EXPORT_FORMAT,
    },
    firstDayOfWeek:{
        type:String,
        enum: Object.values(FIRST_DAY_OF_WEEK),
        default: DEFAULTS.FIRST_DAY_OF_WEEK,
    },
    defaultBudgetAlertPercentage:{
        type:Number,
        min:0,
        max:100,
        default: DEFAULTS.BUDGET_ALERT_PERCENT,
    },
    quietHoursEnabled: { type: Boolean, default: false },
    quietHoursStart:   { type: String, default: '22:00' },
    quietHoursEnd:     { type: String, default: '07:00' },

    notificationEnabled: { type: Boolean, default: true },
    emailNotifications:  { type: Boolean, default: true },
    pushNotifications:   { type: Boolean, default: true },



},
{
    timestamps: true,
    versionKey: false,
}
)
userSettingsSchema.methods.isQuietHours = function(currentMinutes) {
  if (!this.quietHoursEnabled) return false;

  const [startHour, startMinute] = this.quietHoursStart.split(':').map(Number);
  const [endHour, endMinute] = this.quietHoursEnd.split(':').map(Number);
  const start = startHour * 60 + startMinute;
  const end = endHour * 60 + endMinute;

  if (start === end) return false;
  if (start > end) return currentMinutes >= start || currentMinutes < end;
  return currentMinutes >= start && currentMinutes < end;
}

userSettingsSchema.statics.findByUser = function (userId) {
  return this.findOne({ user: userId });
};

const UserSettings = mongoose.model('UserSettings', userSettingsSchema);
export default UserSettings;
    
