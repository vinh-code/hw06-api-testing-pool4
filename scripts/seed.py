"""Insert ordinary EShop coupon fixtures after the demo database is ready."""
import sqlite3
import sys

with sqlite3.connect(sys.argv[1], timeout=20) as database:
    user_id, = database.execute("SELECT id FROM users WHERE email = ?", ("test@eshop.com",)).fetchone()
    fixtures = [
        ("HW06-INACTIVE", 0, 0),
        ("HW06-ONE-USE", 1, 1),
        ("HW06-EXHAUSTED", 1, 2),
        ("HW06-ABOVE-LIMIT", 1, 3),
    ]
    for code, active, uses in fixtures:
        coupon = database.execute(
            """INSERT INTO coupons
               (code, type, discount_value, min_order_amount, expired_at, is_active, max_uses_per_user)
               VALUES (?, 'fixed', 100000, 300000, '2099-12-31', ?, 2)""",
            (code, active),
        )
        database.executemany(
            "INSERT INTO coupon_usage (coupon_id, user_id) VALUES (?, ?)",
            [(coupon.lastrowid, user_id)] * uses,
        )

    additional = [
        ("HW06-EXPIRES-TODAY", "fixed", 100000, 300000, None, 2),
        ("HW06-LIVE-USAGE", "fixed", 100000, 300000, "2099-12-31", 1),
        ("HW06-PERCENT12", "percent", 12, 100000, "2099-12-31", 2),
    ]
    database.executemany(
        """INSERT INTO coupons
           (code, type, discount_value, min_order_amount, expired_at, is_active, max_uses_per_user)
           VALUES (?, ?, ?, ?, COALESCE(?, date('now')), 1, ?)""",
        additional,
    )
