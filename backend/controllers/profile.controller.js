const profileService = require('../services/profile.service');

exports.getProfile = async (req, res) => {
  try {
    const profile = await profileService.getProfileByUserId(req.user.user_id);
    if (!profile) {
      return res.status(404).json({ message: 'Profil introuvable.' });
    }
    res.status(200).json({ data: profile });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    // If multer handled a file upload, set profile_image to the uploaded path (absolute URL)
    if (req.file) {
      const host = req.get('host');
      const protocol = req.protocol;
      req.body.profile_image = `${protocol}://${host}/uploads/${req.file.filename}`;
    }

    const updatedProfile = await profileService.updateProfile(req.user.user_id, req.body);
    if (!updatedProfile) {
      return res.status(404).json({ message: 'Profil introuvable.' });
    }
    res.status(200).json({ data: updatedProfile });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.updatePassword = async (req, res) => {
  try {
    const result = await profileService.updatePassword(req.user.user_id, req.body);
    res.status(200).json(result);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};
