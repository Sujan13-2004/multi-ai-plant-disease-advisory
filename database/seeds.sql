-- =============================================================================
-- PRJ-17: Initial PostgreSQL Seed Data Aligned with Approved Architecture
-- =============================================================================

-- Seed Crops
INSERT INTO crops (name, name_kannada, scientific_name, description) VALUES
('Tomato', 'ಟೊಮೇಟೊ', 'Solanum lycopersicum', 'Major horticultural crop susceptible to early and late blights.'),
('Potato', 'ಆಲೂಗಡ್ಡೆ', 'Solanum tuberosum', 'Staple tuber crop vulnerable to Alternaria and Phytophthora.'),
('Corn', 'ಮೆಕ್ಕೆಜೋಳ', 'Zea mays', 'Cereal crop prone to common rust and northern leaf blight.'),
('Apple', 'ಸೇಬು', 'Malus domestica', 'Tree fruit susceptible to apple scab and black rot.')
ON CONFLICT (name) DO NOTHING;

-- Seed Diseases with Kannada Localization
INSERT INTO diseases (crop_id, name, name_kannada, pathogen_type, plantvillage_label, symptoms) VALUES
(1, 'Early Blight', 'ಮುಂಚಿನ ಕಳೆ ರೋಗ', 'fungus', 'Tomato___Early_blight', 'Dark concentric target rings on older foliage with yellow chlorotic halos.'),
(1, 'Late Blight', 'ತಡವಾದ ಕಳೆ ರೋಗ', 'fungus', 'Tomato___Late_blight', 'Large water-soaked dark lesions with delicate white fungal mildew on leaf undersides.'),
(1, 'Bacterial Spot', 'ಬ್ಯಾಕ್ಟೀರಿಯಾದ ಕಲೆ ರೋಗ', 'bacterium', 'Tomato___Bacterial_spot', 'Small, dark angular lesions with greasy margins.'),
(1, 'Healthy', 'ಆರೋಗ್ಯಕರ ಬೆಳೆ', 'healthy', 'Tomato___healthy', 'Vibrant green foliage with no detectable lesions.'),
(2, 'Early Blight', 'ಮುಂಚಿನ ಕಳೆ ರೋಗ', 'fungus', 'Potato___Early_blight', 'Concentric target spots on lower potato leaves.'),
(2, 'Late Blight', 'ತಡವಾದ ಕಳೆ ರೋಗ', 'fungus', 'Potato___Late_blight', 'Rapid foliar decay in cool, humid weather.')
ON CONFLICT (plantvillage_label) DO NOTHING;
