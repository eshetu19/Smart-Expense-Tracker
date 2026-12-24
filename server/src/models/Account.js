import mongoose from 'mongoose'

import {ACCOUNT_TYPES,DEFAULTS} from '../config/constants.js'
const accountSchema=new mongoose.Schema(
    {
     user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true,
        index:true
     },
     name:{
        type:String,
        required:[true,'Account name is required'],
        trim:true,
        maxlength:100
     },
     accountType:{
        type:String,
        enum:Object.values(ACCOUNT_TYPES),
        required:[true,'Account type is required'],
        
     },
     openingBalanceCents:{
        type:Number,
        required:true,
        default:0,
        min:[0,'Opening balance cannot be negative']
     },
     currentBalanceCents:{
        type:Number,
        required:true,
        default:0

     },
     currency:{
        type:String,
        required:true,
        default:DEFAULTS.CURRENCY,
        uppercase:true,
        trim:true,
        minlength:3,
        maxlength:3,
        match: [/^[A-Z]{3}$/, 'Currency must be a 3-letter uppercase code']

     },
     color:{
        type:String,
        default:null,
        maxlength:20

     },
     icon:{
        type:String,
        default:null,
        maxlength:100
        
     },
     isActive:{
      type:Boolean,
      default:true

     }

    },
    {
        timestamps:true,
        versionKey:false,
        toJSON:{virtuals:true},
        toObject:{virtuals:true}
    }

)

accountSchema.index({user:1,name:1},{unique:true})

accountSchema.index({user:1,isActive:1})

accountSchema.virtual('openingBalance').get(function(){
   return this.openingBalanceCents/100
})

accountSchema.virtual('currentBalance').get(function(){
   return this.currentBalanceCents/100
})

const Account=mongoose.model('Account',accountSchema)
export default Account;