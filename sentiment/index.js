
require('dotenv').config();

const express = require('express');
const axios = require('axios');
const logger = require('pino')();

const expressPino = require('express-pino-logger')({ logger });

// Task 1: Import Natural
const natural = require('natural');

// Task 2: Initialize Express
const app = express();

const port = process.env.PORT || 3000;

app.use(express.json());
app.use(expressPino);

// Task 3: Create POST /sentiment
app.post('/sentiment', async (req, res) => {

    // Task 4: Extract sentence
    const sentence = req.body?.sentence ?? req.query.sentence;

    if (!sentence) {
        logger.error('No sentence provided');

        return res.status(400).json({
            error: 'No sentence provided'
        });
    }

    // Initialize sentiment analyzer
    const Analyzer = natural.SentimentAnalyzer;
    const stemmer = natural.PorterStemmer;

    const analyzer = new Analyzer(
        'English',
        stemmer,
        'afinn'
    );

    try {
        const analysisResult = analyzer.getSentiment(
            sentence.split(' ')
        );

        let sentiment = 'neutral';

        // Task 5: Classify sentiment
        if (analysisResult < 0) {
            sentiment = 'negative';
        } else if (analysisResult > 0.33) {
            sentiment = 'positive';
        }

        logger.info(
            `Sentiment analysis result: ${analysisResult}`
        );

        // Task 6: Success response
        res.status(200).json({
            sentimentScore: analysisResult,
            sentiment: sentiment
        });

    } catch (error) {
        logger.error(
            `Error performing sentiment analysis: ${error}`
        );

        // Task 7: Error response
        res.status(500).json({
            message: 'Error performing sentiment analysis'
        });
    }
});

app.listen(port, () => {
    logger.info(`Server running on port ${port}`);
});
