import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { ContentService } from './content.service';

@Resolver('Content')
export class ContentResolver {
  constructor(private readonly contentService: ContentService) {}

  // TODO: Add GraphQL schema definitions and resolvers
  // This will be implemented once we set up the GraphQL schema properly
}
