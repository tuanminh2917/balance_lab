const express = require('express');
const app = express();
const fs = require('fs');
const path = require('path');

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'balance_lab_v8.html'));
});

app.get('/api/events', (req, res) => {
    fs.readFile(path.join(__dirname, 'events.json'), 'utf8', (err, data) => {
        if (err) {
            console.error('Error reading events.json:', err);
            return res.status(500).json({ error: 'Internal Server Error' });
        }

        try {
            const events = JSON.parse(data);
            res.json(events);
        } catch (parseErr) {
            console.error('Error parsing events.json:', parseErr);
            res.status(500).json({ error: 'Internal Server Error' });
        }
    });
});

// route to save events to events.json
app.post('/api/events', (req, res) => {
    let body = '';
    req.on('data', chunk => {
        body += chunk.toString();
    });

    req.on('end', () => {
        try {
            // Parse dữ liệu từ client (đây nên là toàn bộ danh sách events mới)
            const allEvents = JSON.parse(body);

            // Ghi trực tiếp vào file. fs.writeFile sẽ xóa trắng nội dung cũ để ghi mới.
            fs.writeFile(
                path.join(__dirname, 'events.json'), 
                JSON.stringify(allEvents, null, 2), 
                'utf8', 
                (writeErr) => {
                    if (writeErr) {
                        console.error('Error writing to events.json:', writeErr);
                        return res.status(500).json({ error: 'Internal Server Error' });
                    }
                    res.json({ message: 'Data overwritten successfully' });
                }
            );
        } catch (parseErr) {
            console.error('Error parsing request body:', parseErr);
            res.status(400).json({ error: 'Invalid JSON data' });
        }
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});