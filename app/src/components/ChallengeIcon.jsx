import {
  Apple, Beef, Bike, Carrot, Coffee, CookingPot, CupSoda, Gift, GlassWater, HandHeart, Handshake,
  Hourglass, Leaf, MailX, Package, Plane, Power, Recycle, Salad, Shirt, ShoppingBag, ShoppingBasket,
  ShowerHead, Smartphone, Snowflake, Thermometer, TrainFront, TramFront, WashingMachine, Wrench,
} from 'lucide-react'

const ICONS = {
  apple: Apple, beef: Beef, bike: Bike, carrot: Carrot, coffee: Coffee, 'cooking-pot': CookingPot,
  'cup-soda': CupSoda, gift: Gift, 'glass-water': GlassWater, 'hand-heart': HandHeart,
  handshake: Handshake, hourglass: Hourglass, 'mail-x': MailX, package: Package, plane: Plane,
  power: Power, recycle: Recycle, salad: Salad, shirt: Shirt, 'shopping-bag': ShoppingBag,
  'shopping-basket': ShoppingBasket, 'shower-head': ShowerHead, smartphone: Smartphone,
  snowflake: Snowflake, thermometer: Thermometer, 'train-front': TrainFront,
  'tram-front': TramFront, 'washing-machine': WashingMachine, wrench: Wrench,
}

// Thin line icon, 1.8px stroke (DESIGN.md).
export function ChallengeIcon({ name, className = '' }) {
  const Icon = ICONS[name] ?? Leaf
  return <Icon strokeWidth={1.8} aria-hidden="true" className={`size-6 shrink-0 ${className}`} />
}
