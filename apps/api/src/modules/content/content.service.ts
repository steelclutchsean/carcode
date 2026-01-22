import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import {
  Content,
  ContentStatus,
  ContentType,
  Prisma,
} from '@carcode/db';
import {
  CreateContentInput,
  UpdateContentInput,
  ContentFilter,
  Pagination,
} from '@carcode/shared';

@Injectable()
export class ContentService {
  private readonly logger = new Logger(ContentService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Create new content
   */
  async create(userId: string, data: CreateContentInput): Promise<Content> {
    try {
      // Verify user has access to team
      const teamMember = await this.prisma.teamMember.findFirst({
        where: {
          teamId: data.teamId,
          userId,
        },
      });

      if (!teamMember) {
        throw new ForbiddenException('You do not have access to this team');
      }

      // Create content
      const content = await this.prisma.content.create({
        data: {
          teamId: data.teamId,
          type: data.type,
          title: data.title,
          body: data.body,
          metadata: data.metadata as Prisma.JsonObject,
          seoData: data.seoData as Prisma.JsonObject,
          authorId: userId,
          status: ContentStatus.DRAFT,
          scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
        },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
            },
          },
          team: {
            select: {
              id: true,
              name: true,
              slug: true,
            },
          },
          tags: {
            include: {
              tag: true,
            },
          },
        },
      });

      this.logger.log(`Content created: ${content.id} by user ${userId}`);

      return content;
    } catch (error) {
      this.logger.error('Error creating content:', error);
      throw error;
    }
  }

  /**
   * Find content by ID
   */
  async findById(userId: string, contentId: string): Promise<Content> {
    const content = await this.prisma.content.findUnique({
      where: { id: contentId },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
        team: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
        versions: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 10,
          include: {
            changedByUser: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
        },
        approvals: {
          orderBy: {
            requestedAt: 'desc',
          },
          include: {
            approver: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true,
              },
            },
          },
        },
        scheduledPublish: {
          where: {
            status: {
              in: ['PENDING', 'PROCESSING'],
            },
          },
        },
      },
    });

    if (!content) {
      throw new NotFoundException('Content not found');
    }

    // Check if user has access to this content's team
    await this.verifyTeamAccess(userId, content.teamId);

    return content;
  }

  /**
   * Find all content with filters and pagination
   */
  async findAll(
    userId: string,
    teamId: string,
    filter?: ContentFilter,
    pagination?: Pagination
  ): Promise<{ items: Content[]; total: number }> {
    // Verify team access
    await this.verifyTeamAccess(userId, teamId);

    const { page = 1, limit = 20, sortBy = 'createdAt', sortOrder = 'desc' } = pagination || {};
    const skip = (page - 1) * limit;

    // Build where clause
    const where: Prisma.ContentWhereInput = {
      teamId,
      deletedAt: null,
    };

    if (filter) {
      if (filter.type) {
        where.type = filter.type as ContentType;
      }
      if (filter.status) {
        where.status = filter.status as ContentStatus;
      }
      if (filter.authorId) {
        where.authorId = filter.authorId;
      }
      if (filter.search) {
        where.OR = [
          { title: { contains: filter.search, mode: 'insensitive' } },
          { body: { contains: filter.search, mode: 'insensitive' } },
        ];
      }
      if (filter.dateFrom || filter.dateTo) {
        where.createdAt = {};
        if (filter.dateFrom) {
          where.createdAt.gte = new Date(filter.dateFrom);
        }
        if (filter.dateTo) {
          where.createdAt.lte = new Date(filter.dateTo);
        }
      }
      if (filter.tags && filter.tags.length > 0) {
        where.tags = {
          some: {
            tag: {
              slug: {
                in: filter.tags,
              },
            },
          },
        };
      }
    }

    const [items, total] = await Promise.all([
      this.prisma.content.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          [sortBy]: sortOrder,
        },
        include: {
          author: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
            },
          },
          tags: {
            include: {
              tag: true,
            },
          },
          _count: {
            select: {
              comments: true,
              versions: true,
            },
          },
        },
      }),
      this.prisma.content.count({ where }),
    ]);

    return { items, total };
  }

  /**
   * Update content
   */
  async update(
    userId: string,
    contentId: string,
    data: UpdateContentInput
  ): Promise<Content> {
    // Get existing content
    const existing = await this.prisma.content.findUnique({
      where: { id: contentId },
    });

    if (!existing) {
      throw new NotFoundException('Content not found');
    }

    // Verify team access
    await this.verifyTeamAccess(userId, existing.teamId);

    // Create version if body changed
    if (data.body && data.body !== existing.body) {
      await this.prisma.contentVersion.create({
        data: {
          contentId,
          body: existing.body || '',
          metadata: existing.metadata as Prisma.JsonObject,
          changedBy: userId,
          changeNote: 'Content updated',
        },
      });
    }

    // Update content
    const updated = await this.prisma.content.update({
      where: { id: contentId },
      data: {
        title: data.title,
        body: data.body,
        metadata: data.metadata as Prisma.JsonObject,
        seoData: data.seoData as Prisma.JsonObject,
        status: data.status as ContentStatus,
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : undefined,
        updatedAt: new Date(),
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
        team: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });

    this.logger.log(`Content updated: ${contentId} by user ${userId}`);

    return updated;
  }

  /**
   * Delete content (soft delete)
   */
  async delete(userId: string, contentId: string): Promise<boolean> {
    const content = await this.prisma.content.findUnique({
      where: { id: contentId },
    });

    if (!content) {
      throw new NotFoundException('Content not found');
    }

    // Verify team access
    await this.verifyTeamAccess(userId, content.teamId);

    // Soft delete
    await this.prisma.content.update({
      where: { id: contentId },
      data: {
        deletedAt: new Date(),
        status: ContentStatus.ARCHIVED,
      },
    });

    this.logger.log(`Content deleted: ${contentId} by user ${userId}`);

    return true;
  }

  /**
   * Change content status
   */
  async changeStatus(
    userId: string,
    contentId: string,
    newStatus: ContentStatus
  ): Promise<Content> {
    const content = await this.prisma.content.findUnique({
      where: { id: contentId },
    });

    if (!content) {
      throw new NotFoundException('Content not found');
    }

    // Verify team access
    await this.verifyTeamAccess(userId, content.teamId);

    // Validate status transition
    this.validateStatusTransition(content.status, newStatus);

    // Update status
    const updated = await this.prisma.content.update({
      where: { id: contentId },
      data: {
        status: newStatus,
        publishedAt:
          newStatus === ContentStatus.PUBLISHED && !content.publishedAt
            ? new Date()
            : content.publishedAt,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          },
        },
      },
    });

    this.logger.log(
      `Content status changed: ${contentId} from ${content.status} to ${newStatus}`
    );

    return updated;
  }

  /**
   * Get content statistics for team
   */
  async getStats(userId: string, teamId: string) {
    await this.verifyTeamAccess(userId, teamId);

    const [
      totalContent,
      draftCount,
      inReviewCount,
      approvedCount,
      publishedCount,
      scheduledCount,
      contentByType,
    ] = await Promise.all([
      this.prisma.content.count({
        where: { teamId, deletedAt: null },
      }),
      this.prisma.content.count({
        where: { teamId, status: ContentStatus.DRAFT, deletedAt: null },
      }),
      this.prisma.content.count({
        where: { teamId, status: ContentStatus.IN_REVIEW, deletedAt: null },
      }),
      this.prisma.content.count({
        where: { teamId, status: ContentStatus.APPROVED, deletedAt: null },
      }),
      this.prisma.content.count({
        where: { teamId, status: ContentStatus.PUBLISHED, deletedAt: null },
      }),
      this.prisma.content.count({
        where: { teamId, status: ContentStatus.SCHEDULED, deletedAt: null },
      }),
      this.prisma.content.groupBy({
        by: ['type'],
        where: { teamId, deletedAt: null },
        _count: true,
      }),
    ]);

    return {
      total: totalContent,
      byStatus: {
        draft: draftCount,
        inReview: inReviewCount,
        approved: approvedCount,
        published: publishedCount,
        scheduled: scheduledCount,
      },
      byType: contentByType.reduce((acc, item) => {
        acc[item.type] = item._count;
        return acc;
      }, {} as Record<string, number>),
    };
  }

  /**
   * Verify user has access to team
   */
  private async verifyTeamAccess(userId: string, teamId: string): Promise<void> {
    const teamMember = await this.prisma.teamMember.findFirst({
      where: {
        teamId,
        userId,
      },
    });

    if (!teamMember) {
      throw new ForbiddenException('You do not have access to this team');
    }
  }

  /**
   * Validate status transition
   */
  private validateStatusTransition(currentStatus: ContentStatus, newStatus: ContentStatus): void {
    const validTransitions: Record<ContentStatus, ContentStatus[]> = {
      [ContentStatus.DRAFT]: [
        ContentStatus.IN_REVIEW,
        ContentStatus.SCHEDULED,
        ContentStatus.ARCHIVED,
      ],
      [ContentStatus.IN_REVIEW]: [
        ContentStatus.DRAFT,
        ContentStatus.APPROVED,
        ContentStatus.CHANGES_REQUESTED,
        ContentStatus.REJECTED,
      ],
      [ContentStatus.CHANGES_REQUESTED]: [ContentStatus.DRAFT, ContentStatus.IN_REVIEW],
      [ContentStatus.APPROVED]: [
        ContentStatus.SCHEDULED,
        ContentStatus.PUBLISHED,
        ContentStatus.DRAFT,
      ],
      [ContentStatus.SCHEDULED]: [ContentStatus.PUBLISHED, ContentStatus.DRAFT],
      [ContentStatus.PUBLISHED]: [ContentStatus.ARCHIVED],
      [ContentStatus.ARCHIVED]: [ContentStatus.DRAFT],
      [ContentStatus.REJECTED]: [ContentStatus.DRAFT],
    };

    const allowedTransitions = validTransitions[currentStatus];

    if (!allowedTransitions.includes(newStatus)) {
      throw new BadRequestException(
        `Cannot transition from ${currentStatus} to ${newStatus}`
      );
    }
  }
}
