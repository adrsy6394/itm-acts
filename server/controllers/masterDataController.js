import { District, Area, School } from '../models/index.js';
import { logAudit } from '../utils/auditLogger.js';

// --- DISTRICTS ---
export async function listDistricts(req, res) {
  try {
    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }
    const districts = await District.find(filter).sort({ name: 1 });
    return res.status(200).json({ districts });
  } catch (error) {
    console.error('listDistricts error:', error);
    return res.status(500).json({ message: 'Failed to load districts' });
  }
}

export async function createDistrict(req, res) {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    if (!name) {
      return res.status(400).json({ message: 'District name is required' });
    }

    const normalizedName = name.toLowerCase();
    const existing = await District.findOne({ normalizedName });
    if (existing) {
      return res.status(409).json({ message: 'District already exists' });
    }

    const district = await District.create({ name, normalizedName, status: 'active' });
    await logAudit({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: 'DISTRICT_CREATED',
      entityType: 'District',
      entityId: district._id,
      afterValue: { name: district.name, status: district.status },
    });

    return res.status(201).json({ district });
  } catch (error) {
    console.error('createDistrict error:', error);
    return res.status(500).json({ message: 'Failed to create district' });
  }
}

export async function updateDistrict(req, res) {
  try {
    const district = await District.findById(req.params.id);
    if (!district) {
      return res.status(404).json({ message: 'District not found' });
    }

    const beforeValue = { name: district.name, status: district.status };

    if (typeof req.body?.name === 'string' && req.body.name.trim()) {
      const nextName = req.body.name.trim();
      const nextNormalized = nextName.toLowerCase();
      const duplicate = await District.findOne({
        normalizedName: nextNormalized,
        _id: { $ne: district._id },
      });
      if (duplicate) {
        return res.status(409).json({ message: 'Another district with this name already exists' });
      }
      district.name = nextName;
      district.normalizedName = nextNormalized;
    }

    if (req.body?.status && ['active', 'inactive'].includes(req.body.status)) {
      district.status = req.body.status;
    }

    await district.save();

    await logAudit({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: 'DISTRICT_UPDATED',
      entityType: 'District',
      entityId: district._id,
      beforeValue,
      afterValue: { name: district.name, status: district.status },
    });

    return res.status(200).json({ district });
  } catch (error) {
    console.error('updateDistrict error:', error);
    return res.status(500).json({ message: 'Failed to update district' });
  }
}

// --- AREAS ---
export async function listAreas(req, res) {
  try {
    const filter = {};
    if (req.query.districtId) {
      filter.districtId = req.query.districtId;
    }
    if (req.query.status) {
      filter.status = req.query.status;
    }
    const areas = await Area.find(filter).populate('districtId', 'name status').sort({ name: 1 });
    return res.status(200).json({ areas });
  } catch (error) {
    console.error('listAreas error:', error);
    return res.status(500).json({ message: 'Failed to load areas' });
  }
}

export async function createArea(req, res) {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const districtId = req.body?.districtId;

    if (!name || !districtId) {
      return res.status(400).json({ message: 'Area name and districtId are required' });
    }

    const district = await District.findById(districtId);
    if (!district) {
      return res.status(404).json({ message: 'Selected district not found' });
    }

    const normalizedName = name.toLowerCase();
    const existing = await Area.findOne({ normalizedName, districtId });
    if (existing) {
      return res.status(409).json({ message: 'Area already exists in this district' });
    }

    const area = await Area.create({ name, normalizedName, districtId, status: 'active' });
    await logAudit({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: 'AREA_CREATED',
      entityType: 'Area',
      entityId: area._id,
      afterValue: { name: area.name, districtId: area.districtId, status: area.status },
    });

    return res.status(201).json({ area });
  } catch (error) {
    console.error('createArea error:', error);
    return res.status(500).json({ message: 'Failed to create area' });
  }
}

export async function updateArea(req, res) {
  try {
    const area = await Area.findById(req.params.id);
    if (!area) {
      return res.status(404).json({ message: 'Area not found' });
    }

    const beforeValue = { name: area.name, districtId: area.districtId, status: area.status };

    if (req.body?.districtId) {
      const district = await District.findById(req.body.districtId);
      if (!district) {
        return res.status(404).json({ message: 'Selected district not found' });
      }
      area.districtId = req.body.districtId;
    }

    if (typeof req.body?.name === 'string' && req.body.name.trim()) {
      area.name = req.body.name.trim();
      area.normalizedName = area.name.toLowerCase();
    }

    const duplicate = await Area.findOne({
      normalizedName: area.normalizedName,
      districtId: area.districtId,
      _id: { $ne: area._id },
    });
    if (duplicate) {
      return res.status(409).json({ message: 'Area already exists in this district' });
    }

    if (req.body?.status && ['active', 'inactive'].includes(req.body.status)) {
      area.status = req.body.status;
    }

    await area.save();

    await logAudit({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: 'AREA_UPDATED',
      entityType: 'Area',
      entityId: area._id,
      beforeValue,
      afterValue: { name: area.name, districtId: area.districtId, status: area.status },
    });

    return res.status(200).json({ area });
  } catch (error) {
    console.error('updateArea error:', error);
    return res.status(500).json({ message: 'Failed to update area' });
  }
}

// --- SCHOOLS / COLLEGES ---
export async function listSchools(req, res) {
  try {
    const filter = {};
    if (req.query.districtId) filter.districtId = req.query.districtId;
    if (req.query.areaId) filter.areaId = req.query.areaId;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.search) {
      filter.name = { $regex: req.query.search.trim(), $options: 'i' };
    }

    const schools = await School.find(filter)
      .populate('districtId', 'name')
      .populate('areaId', 'name')
      .sort({ name: 1 });

    return res.status(200).json({ schools });
  } catch (error) {
    console.error('listSchools error:', error);
    return res.status(500).json({ message: 'Failed to load schools/colleges' });
  }
}

export async function createSchool(req, res) {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const { districtId, areaId } = req.body || {};

    if (!name || !districtId || !areaId) {
      return res.status(400).json({ message: 'School name, districtId, and areaId are required' });
    }

    const area = await Area.findOne({ _id: areaId, districtId });
    if (!area) {
      return res.status(400).json({ message: 'Area does not belong to the selected district' });
    }

    const normalizedName = name.toLowerCase();
    const existing = await School.findOne({ normalizedName, areaId });
    if (existing) {
      return res.status(409).json({ message: 'School/College already exists in this area' });
    }

    const school = await School.create({
      name,
      normalizedName,
      districtId,
      areaId,
      status: 'active',
    });

    await logAudit({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: 'SCHOOL_CREATED',
      entityType: 'School',
      entityId: school._id,
      afterValue: { name: school.name, districtId, areaId, status: school.status },
    });

    return res.status(201).json({ school });
  } catch (error) {
    console.error('createSchool error:', error);
    return res.status(500).json({ message: 'Failed to create school/college' });
  }
}

export async function updateSchool(req, res) {
  try {
    const school = await School.findById(req.params.id);
    if (!school) {
      return res.status(404).json({ message: 'School/College not found' });
    }

    const beforeValue = {
      name: school.name,
      districtId: school.districtId,
      areaId: school.areaId,
      status: school.status,
    };

    const nextDistrictId = req.body?.districtId || school.districtId;
    const nextAreaId = req.body?.areaId || school.areaId;

    const area = await Area.findOne({ _id: nextAreaId, districtId: nextDistrictId });
    if (!area) {
      return res.status(400).json({ message: 'Area does not belong to the selected district' });
    }

    school.districtId = nextDistrictId;
    school.areaId = nextAreaId;

    if (typeof req.body?.name === 'string' && req.body.name.trim()) {
      school.name = req.body.name.trim();
      school.normalizedName = school.name.toLowerCase();
    }

    const duplicate = await School.findOne({
      normalizedName: school.normalizedName,
      areaId: school.areaId,
      _id: { $ne: school._id },
    });
    if (duplicate) {
      return res.status(409).json({ message: 'School/College already exists in this area' });
    }

    if (req.body?.status && ['active', 'inactive'].includes(req.body.status)) {
      school.status = req.body.status;
    }

    await school.save();

    await logAudit({
      actorId: req.user._id,
      actorRole: req.user.role,
      action: 'SCHOOL_UPDATED',
      entityType: 'School',
      entityId: school._id,
      beforeValue,
      afterValue: {
        name: school.name,
        districtId: school.districtId,
        areaId: school.areaId,
        status: school.status,
      },
    });

    return res.status(200).json({ school });
  } catch (error) {
    console.error('updateSchool error:', error);
    return res.status(500).json({ message: 'Failed to update school/college' });
  }
}
