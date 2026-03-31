import mongoose from 'mongoose';

const CentreSchema = new mongoose.Schema({
  name:      { type: String, required: true },
  address:   { type: String, default: '' },
  city:      { type: String, default: '' },
  state:     { type: String, default: '' },
  zip:       { type: String, default: '' },
  phone:     { type: String, default: '' },
  website:   { type: String, default: '' },
  rating:    { type: String, default: '' },
  reviews:   { type: String, default: '' },
  mapsUrl:   { type: String, default: '' },
  source:    { type: String, enum: ['google_maps', 'website'], default: 'google_maps' },
}, { timestamps: true });

export default mongoose.models.Centre || mongoose.model('Centre', CentreSchema);