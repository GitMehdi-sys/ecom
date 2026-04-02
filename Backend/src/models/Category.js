import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
  slug: { 
    type: String, 
    required: true, 
    unique: true,
    trim: true,
    lowercase: true
  },
  nameEn: { 
    type: String, 
    required: true 
  },
  nameIt: { 
    type: String, 
    required: true 
  },
  icon: { 
    type: String, 
    required: true,
    default: 'category' // Fallback Material Symbol icon
  }
}, { timestamps: true });

export default mongoose.model('Category', categorySchema);
