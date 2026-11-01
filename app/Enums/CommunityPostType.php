<?php

namespace App\Enums;

/**
 * Values of `community_posts.post_type`; each one is also the morph map alias
 * of the post model (docs/DESIGN.md 5.2).
 */
enum CommunityPostType: string
{
    case News = 'news';
    case Event = 'event';
}
