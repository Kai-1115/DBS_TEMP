const Navigation = require('../models/navigation');

exports.navigate = async (req, res) => {
    try {
        const { startBuilding, endBuilding } = req.body;
        
        if (!startBuilding || !endBuilding) {
            return res.status(400).json({ error: '請提供起點和終點建築' });
        }

        const result = await Navigation.navigateBetweenBuildings(startBuilding, endBuilding);
        
        if (result.error) {
            return res.status(404).json(result);
        }

        res.json(result);
    } catch (error) {
        console.error('導航錯誤:', error);
        res.status(500).json({ error: '導航時發生錯誤' });
    }
};
