import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// Register new member (global)
router.post('/', async (req: Request, res: Response) => {
  try {
    const { name, avatar } = req.body;

    if (!name || !avatar) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if member already exists (case-insensitive)
    const existing = await prisma.familyMember.findFirst({
      where: {
        name: {
          equals: name,
          mode: 'insensitive'
        }
      }
    });

    if (existing) {
      return res.status(400).json({ error: 'A family member with this name already exists' });
    }

    const member = await prisma.familyMember.create({
      data: {
        name,
        avatar
      }
    });

    res.status(201).json(member);
  } catch (error) {
    console.error('Error creating member:', error);
    res.status(500).json({ error: 'Failed to create member' });
  }
});

// Get all global members
router.get('/', async (req: Request, res: Response) => {
  try {
    const members = await prisma.familyMember.findMany({
      include: {
        votes: true
      }
    });

    res.json(members);
  } catch (error) {
    console.error('Error fetching members:', error);
    res.status(500).json({ error: 'Failed to fetch members' });
  }
});

// Get members in a session (for backward compatibility)
router.get('/session/:sessionId', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;

    const sessionMembers = await prisma.sessionMember.findMany({
      where: { sessionId },
      include: {
        member: {
          include: {
            votes: true
          }
        }
      }
    });

    const members = sessionMembers.map(sm => sm.member);

    res.json(members);
  } catch (error) {
    console.error('Error fetching session members:', error);
    res.status(500).json({ error: 'Failed to fetch session members' });
  }
});

// Join session (link member to session)
router.post('/join', async (req: Request, res: Response) => {
  try {
    const { sessionId, memberId } = req.body;

    if (!sessionId || !memberId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const sessionMember = await prisma.sessionMember.create({
      data: {
        sessionId,
        memberId
      },
      include: {
        member: true
      }
    });

    res.status(201).json(sessionMember.member);
  } catch (error) {
    console.error('Error joining session:', error);
    res.status(500).json({ error: 'Failed to join session' });
  }
});

export default router;