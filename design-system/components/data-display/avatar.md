# Avatar

## 1. Purpose

Represents a user or person through a profile image, initials, or fallback icon.

Use cases:
- User profile
- Account owner identification
- User menu
- Profile settings
- People-related information

## 2. Variants

- **Image:** Displays a user's profile photograph.
- **Initials:** Displays one or two initials when no image is available.
- **Fallback:** Displays a generic profile icon.
- **With Status:** Displays an optional status indicator when relevant.

## 3. Sizes
-------------------------------------------------------
| Size        | Dimensions | Typical Usage            |
-------------------------------------------------------
| Extra Small | 24 × 24px  | Compact lists            |
| Small       | 32 × 32px  | Navigation and metadata  |
| Medium      | 40 × 40px  | Standard profile display |
| Large       | 48 × 48px  | Profile cards            |
| Extra Large | 64 × 64px  | Profile sections         |
-------------------------------------------------------
Medium is the default.

## 4. Anatomy

1. Circular or rounded image container
2. Profile image, initials, or fallback icon
3. Optional status indicator

## 5. States

- Image loaded
- Image loading
- Image unavailable
- Initials fallback
- Generic fallback
- Optional status indicator

## 6. Behavior

- Display the profile image when available.
- Use initials when an image is unavailable.
- Use a generic icon when initials cannot be determined.
- Crop images consistently without distorting them.
- Preserve the original image aspect ratio.
- Provide an appropriate fallback when image loading fails.
- Do not expose private information through avatar labels or metadata.

## 7. Responsive Behavior

- Maintain consistent dimensions.
- Avoid shrinking below the minimum usable size.
- Keep avatars aligned with adjacent text.
- Use appropriate sizes for compact navigation and mobile layouts.

## 8. Accessibility

- Provide meaningful alternative text when the image conveys identity.
- Treat decorative avatars appropriately for assistive technologies.
- Do not rely on initials alone when additional identification is necessary.
- Ensure status indicators have accessible meaning when important.

## 9. Design Token Dependencies

- `color.background.surface-secondary`
- `color.text.primary`
- `color.text.secondary`
- `borderRadius.full`
- `fontWeight.medium`

## 10. Validation Checklist

- [ ] Supports profile images.
- [ ] Provides initials and generic fallbacks.
- [ ] Handles image loading failures.
- [ ] Crops images consistently.
- [ ] Maintains correct dimensions.
- [ ] Provides appropriate accessibility text.
- [ ] Uses design tokens consistently.