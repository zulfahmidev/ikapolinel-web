<?php

namespace App\Enums;

/**
 * Values of `community_posts.origin`: a post made inside the community
 * (editable there, deleting removes the post) or one linked from the site
 * (read-only there, deleting only removes the link).
 */
enum CommunityPostOrigin: string
{
    case Community = 'community';
    case Site = 'site';
}
