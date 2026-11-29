/* eslint-disable @next/next/no-img-element */

/**
 * A short-video player's chrome over a hero clip, so each one reads as a posted TikTok:
 * the creator's avatar and action rail on the right, handle and caption bottom left.
 * Sized in container units, so it scales with the tile. Shown once the clip is posted.
 */
const POSTS: Record<number, { caption: string; likes: string; comments: string; shares: string }> =
  {
    1: {
      caption: "Floyd's trainer couldn't believe how fast he was 😳",
      likes: "248K",
      comments: "3,104",
      shares: "12.4K",
    },
    2: {
      caption: "Benavidez was shocked how good he is 👀",
      likes: "512K",
      comments: "6,880",
      shares: "31K",
    },
    3: {
      caption: "Benavidez reveals why boxers pay 3% 💰",
      likes: "96.2K",
      comments: "1,452",
      shares: "4,210",
    },
    4: {
      caption: "He did NOT expect that work rate 😤",
      likes: "331K",
      comments: "4,019",
      shares: "18.7K",
    },
    5: {
      caption: "N3on didn't expect Benavidez to admit this",
      likes: "187K",
      comments: "2,377",
      shares: "9,840",
    },
    6: {
      caption: "Why he never takes pre-workout before a fight",
      likes: "74.5K",
      comments: "988",
      shares: "3,061",
    },
    7: {
      caption: "Benavidez impressed by his boxing skills 🔥",
      likes: "402K",
      comments: "5,233",
      shares: "22.1K",
    },
    8: {
      caption: "Showing off his hands before the Ray fight 💪",
      likes: "159K",
      comments: "2,046",
      shares: "7,512",
    },
  };

export function TikTokChrome({ clip }: { clip: number }) {
  const post = POSTS[clip] ?? POSTS[1];
  return (
    <div aria-hidden="true" className="tt-ui">
      <div className="tt-rail">
        <span className="tt-avatar">
          <img src="/media/streamers/n3on.webp" alt="" />
          <span className="tt-follow">+</span>
        </span>
        <span className="tt-action">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 21.2 10.6 20C5.4 15.4 2 12.3 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1C13.1 3.8 14.8 3 16.5 3 19.6 3 22 5.4 22 8.5c0 3.8-3.4 6.9-8.6 11.5Z" />
          </svg>
          {post.likes}
        </span>
        <span className="tt-action">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 3C6.5 3 2 6.7 2 11.3c0 2.6 1.4 4.9 3.7 6.4L5 21l4-2.1c.9.2 1.9.3 3 .3 5.5 0 10-3.7 10-8.3S17.5 3 12 3Z" />
          </svg>
          {post.comments}
        </span>
        <span className="tt-action">
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M13 4v4C6.5 8.6 3.5 13 3 19c2.3-3.2 5.5-4.7 10-4.8V19l8-7.5Z" />
          </svg>
          {post.shares}
        </span>
      </div>
      <div className="tt-meta">
        <p className="tt-handle">@n3onclips</p>
        <p className="tt-caption">{post.caption}</p>
      </div>
    </div>
  );
}
