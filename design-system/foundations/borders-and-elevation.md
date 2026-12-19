# Borders and Elevation — Smart Personal Expense Tracker



## 1. Purpose

This foundation defines how borders, corner radii, and shadows are used to establish visual structure and hierarchy.

It ensures consistent treatment of:
- Cards and containers.
- Form fields.
- Buttons.
- Dialogs and overlays.
- Navigation elements.
- Interactive surfaces.

## 2. Border System

Borders provide separation, structure, and visual definition.

### Border Width Scale
.......................................................
| Token  | Value | Intended use                       |
.......................................................
| None   | 0px | Elements without borders             |
| Thin   | 1px | Standard component borders           |
| Medium | 2px | Focused or emphasized elements       |
| Thick  | 3px | Strong visual emphasis when necessary|
.......................................................
### Border Color Roles

- Default border: Standard component separation.
- Subtle border: Low-emphasis divisions.
- Strong border: Important boundaries.
- Focus border: Keyboard and interaction focus.
- Disabled border: Inactive components.

Border colors must reference semantic color tokens.

## 3. Corner Radius System

Corner radii establish a consistent visual language.
.................................................
| Token | Value  | Intended use                 |
.................................................
| None  | 0px    | Square corners               |
| XS    | 4px    | Small interface elements     |
| SM    | 6px    | Compact controls             |
| MD    | 8px    | Standard inputs and buttons  |
| LG    | 12px   | Cards and containers         |
| XL    | 16px   | Large cards and dialogs      |
| 2XL   | 20px   | Large feature surfaces       |
| Full  | 9999px | Pills and circular elements  |
.................................................
### Usage Guidelines

- Inputs: SM–MD.
- Buttons: MD.
- Cards: LG.
- Dialogs: XL.
- Status badges: Full.
- Avatars: Full.

These are initial recommendations, not mandatory values for every component.

## 4. Elevation and Shadow System

Elevation communicates hierarchy and separation between surfaces.

### Shadow Scale
.........................................
| Token | Intended use                  |
.........................................
| None  | Flat surfaces                 |
| XS    | Very subtle separation        |
| SM    | Cards and small containers    |
| MD    | Dropdowns and popovers        |
| LG    | Dialogs and prominent overlays|
| XL    | High-priority overlays        |
.........................................
Shadow values will be defined in the machine-readable shadow tokens.

### Usage Guidelines

- Avoid excessive shadows.
- Prefer borders for subtle separation.
- Use elevation to communicate actual layering.
- Maintain consistent shadow treatment.
- Ensure shadows remain visible and appropriate in both themes.

## 5. Surface Hierarchy

The application uses different surface levels:

1. Page background.
2. Standard surface.
3. Elevated surface.
4. Floating or overlay surface.

Each level must have an intentional relationship with the background and surrounding components.

## 6. Theme Considerations

### Light Theme
- Subtle borders define component boundaries.
- Shadows provide separation between surfaces.
- Cards remain visually distinct from the page background.

### Dark Theme
- Surface colors establish most of the hierarchy.
- Borders may need adjusted opacity or brightness.
- Shadows must not be relied upon as the only source of separation.

## 7. Usage Restrictions

- Do not assign arbitrary border radii.
- Avoid unnecessary decorative borders.
- Do not use strong shadows on every card.
- Maintain consistent corner treatments among related components.
- Prefer semantic border tokens.
- Validate all surface treatments in light and dark themes.

## 8. Validation Checklist

- [ ] Border width scale established.
- [ ] Semantic border colors defined.
- [ ] Radius scale established.
- [ ] Shadow hierarchy defined.
- [ ] Surface hierarchy established.
- [ ] Light theme validated.
- [ ] Dark theme validated.
- [ ] Consistency checked across all five modules.

