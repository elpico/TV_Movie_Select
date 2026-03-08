import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// Submit a vote
router.post('/', async (req: Request, res: Response) => {
  try {
    const { sessionId, memberId, movieId, category } = req.body;

    if (!sessionId || !memberId || !movieId || !category) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (!['next_movie', 'next_series'].includes(category)) {
      return res.status(400).json({ error: 'Invalid category' });
    }

    // Check if member already voted in this category for this session
    const existingVote = await prisma.vote.findFirst({
      where: {
        sessionId,
        memberId,
        category
      }
    });

    if (existingVote) {
      // Update existing vote
      const updatedVote = await prisma.vote.update({
        where: { id: existingVote.id },
        data: { movieId }
      });
      return res.json(updatedVote);
    }

    // Create new vote
    const vote = await prisma.vote.create({
      data: {
        sessionId,
        memberId,
        movieId,
        category
      },
      include: {
        member: true,
        movie: true
      }
    });

    res.status(201).json(vote);
  } catch (error) {
    console.error('Error creating vote:', error);
    res.status(500).json({ error: 'Failed to create vote' });
  }
});

// Get votes for a session (with movie details)
router.get('/session/:sessionId', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;

    const votes = await prisma.vote.findMany({
      where: { sessionId },
      include: {
        member: true,
        movie: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json(votes);
  } catch (error) {
    console.error('Error fetching votes:', error);
    res.status(500).json({ error: 'Failed to fetch votes' });
  }
});

// Get vote stats by category
router.get('/stats/:sessionId/:category', async (req: Request, res: Response) => {
  try {
    const { sessionId, category } = req.params;

    if (!['next_movie', 'next_series'].includes(category)) {
      return res.status(400).json({ error: 'Invalid category' });
    }

    const votes = await prisma.vote.groupBy({
      by: ['movieId'],
      where: {
        sessionId,
        category
      },
      _count: {
        movieId: true
      },
      orderBy: {
        _count: {
          movieId: 'desc'
        }
      }
    });

    // Get movie details
    const stats = await Promise.all(
      votes.map(async (vote) => {
        const movie = await prisma.movie.findUnique({
          where: { tmdbId: vote.movieId }
        });
        return {
          movie,
          count: vote._count.movieId
        };
      })
    );

    const totalVotes = votes.reduce((sum, v) => sum + v._count.movieId, 0);
    
    const result = stats.map((item) => ({
      ...item,
      percentage: totalVotes > 0 ? Math.round((item.count / totalVotes) * 100) : 0
    }));

    res.json(result);
  } catch (error) {
    console.error('Error fetching vote stats:', error);
    res.status(500).json({ error: 'Failed to fetch vote stats' });
  }
});

export default router;