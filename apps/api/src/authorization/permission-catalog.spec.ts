import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  ROLE,
  PUBLIC_MODULES,
  CONTENT_MODULES,
  SYSTEM_PERMISSION as P,
  PERMISSION_CATALOG,
  ROLE_CATALOG,
  isPermissionCode,
  validatePermissionCatalog,
  type RoleName,
} from './permission-catalog.js';

function permissions(name: RoleName) {
  const role = ROLE_CATALOG.find(
    (item) => item.name === name,
  );

  assert.ok(role);

  return role.permissions;
}

test('RB01 validates the permission catalog', () => {
  assert.doesNotThrow(validatePermissionCatalog);
});

test('RB02 defines all nine public modules', () => {
  assert.deepEqual(
    [...PUBLIC_MODULES].sort(),
    [
      'about',
      'ai_assistant',
      'digital_services',
      'entertainment',
      'marketplace',
      'news',
      'promotion',
      'sport',
      'training',
    ],
  );
});

test('RB03 defines seven content modules', () => {
  assert.equal(CONTENT_MODULES.length, 7);
});

test('RB04 defines six unique roles', () => {
  assert.equal(ROLE_CATALOG.length, 6);

  assert.equal(
    new Set(ROLE_CATALOG.map((role) => role.name)).size,
    6,
  );
});

test('RB05 defines 33 system permissions', () => {
  assert.equal(Object.values(P).length, 33);
});

test('RB06 defines 82 total permissions', () => {
  assert.equal(PERMISSION_CATALOG.length, 82);
});

test('RB07 rejects duplicate permission codes', () => {
  const codes = PERMISSION_CATALOG.map(
    (item) => item.code,
  );

  assert.equal(new Set(codes).size, codes.length);
});

test('RB08 covers every content module operation', () => {
  const actions = [
    'read',
    'create',
    'update',
    'delete',
    'review',
    'publish',
    'archive',
  ];

  for (const module of CONTENT_MODULES) {
    for (const action of actions) {
      assert.equal(
        isPermissionCode(`${module}.${action}`),
        true,
      );
    }
  }
});

test('RB09 Super Admin has every defined permission', () => {
  assert.deepEqual(
    [...permissions(ROLE.SUPER_ADMIN)].sort(),
    PERMISSION_CATALOG
      .map((item) => item.code)
      .sort(),
  );
});

test('RB10 public user has no admin permissions', () => {
  assert.equal(permissions(ROLE.USER).length, 0);
});

test('RB11 administrative roles have portal access', () => {
  for (const role of ROLE_CATALOG) {
    if (role.name !== ROLE.USER) {
      assert.ok(
        role.permissions.includes(P.ADMIN_ACCESS),
      );

      assert.ok(
        role.permissions.includes(P.DASHBOARD_READ),
      );
    }
  }
});

test('RB12 security permissions require Super Admin', () => {
  const restricted = [
    P.ROLES_MANAGE,
    P.ROLES_ASSIGN,
    P.PERMISSIONS_MANAGE,
    P.USERS_CREATE,
    P.USERS_UPDATE,
    P.USERS_STATUS_UPDATE,
    P.SETTINGS_UPDATE,
    P.AI_KNOWLEDGE_MANAGE,
  ];

  for (const permission of restricted) {
    assert.ok(
      permissions(ROLE.SUPER_ADMIN)
        .includes(permission),
    );

    for (const role of ROLE_CATALOG) {
      if (role.name !== ROLE.SUPER_ADMIN) {
        assert.ok(
          !role.permissions.includes(permission),
          `${role.name} must not receive ${permission}`,
        );
      }
    }
  }
});

test('RB13 Admin can manage operational content', () => {
  const admin = permissions(ROLE.ADMIN);

  for (const module of CONTENT_MODULES) {
    assert.ok(admin.includes(`${module}.read`));
    assert.ok(admin.includes(`${module}.publish`));
    assert.ok(admin.includes(`${module}.archive`));
  }
});

test('RB14 Editor can create and update content', () => {
  const editor = permissions(ROLE.EDITOR);

  for (const module of CONTENT_MODULES) {
    assert.ok(editor.includes(`${module}.read`));
    assert.ok(editor.includes(`${module}.create`));
    assert.ok(editor.includes(`${module}.update`));
  }
});

test('RB15 Editor cannot publish or delete content', () => {
  const editor = permissions(ROLE.EDITOR);

  for (const module of CONTENT_MODULES) {
    assert.ok(!editor.includes(`${module}.publish`));
    assert.ok(!editor.includes(`${module}.delete`));
    assert.ok(!editor.includes(`${module}.archive`));
    assert.ok(!editor.includes(`${module}.review`));
  }
});

test('RB16 Content Manager can publish and archive', () => {
  const manager = permissions(ROLE.CONTENT_MANAGER);

  for (const module of CONTENT_MODULES) {
    assert.ok(manager.includes(`${module}.publish`));
    assert.ok(manager.includes(`${module}.archive`));
    assert.ok(manager.includes(`${module}.review`));
  }
});

test('RB17 Content Manager cannot delete content', () => {
  const manager = permissions(ROLE.CONTENT_MANAGER);

  for (const module of CONTENT_MODULES) {
    assert.ok(!manager.includes(`${module}.delete`));
  }
});

test('RB18 Moderator can read and review content', () => {
  const moderator = permissions(ROLE.MODERATOR);

  for (const module of CONTENT_MODULES) {
    assert.ok(moderator.includes(`${module}.read`));
    assert.ok(moderator.includes(`${module}.review`));
  }
});

test('RB19 Moderator cannot modify or publish content', () => {
  const moderator = permissions(ROLE.MODERATOR);

  for (const module of CONTENT_MODULES) {
    assert.ok(!moderator.includes(`${module}.create`));
    assert.ok(!moderator.includes(`${module}.update`));
    assert.ok(!moderator.includes(`${module}.delete`));
    assert.ok(!moderator.includes(`${module}.publish`));
    assert.ok(!moderator.includes(`${module}.archive`));
  }
});

test('RB20 unknown and wildcard permissions are rejected', () => {
  for (const value of [
    '*',
    'news.*',
    'admin.*',
    'unknown.admin',
    'ADMIN.ACCESS',
    'admin.access ',
    '',
    null,
    undefined,
    123,
    {},
    [],
  ]) {
    assert.equal(isPermissionCode(value), false);
  }
});

test('RB21 every catalog permission is recognized', () => {
  for (const permission of PERMISSION_CATALOG) {
    assert.equal(
      isPermissionCode(permission.code),
      true,
    );
  }
});

test('RB22 every role permission exists in the catalog', () => {
  for (const role of ROLE_CATALOG) {
    for (const permission of role.permissions) {
      assert.equal(isPermissionCode(permission), true);
    }
  }
});

test('RB23 role mappings contain no duplicate permissions', () => {
  for (const role of ROLE_CATALOG) {
    assert.equal(
      new Set(role.permissions).size,
      role.permissions.length,
    );
  }
});

test('RB24 catalog definitions are frozen', () => {
  assert.ok(Object.isFrozen(PERMISSION_CATALOG));
  assert.ok(Object.isFrozen(ROLE_CATALOG));

  for (const permission of PERMISSION_CATALOG) {
    assert.ok(Object.isFrozen(permission));
  }

  for (const role of ROLE_CATALOG) {
    assert.ok(Object.isFrozen(role));
    assert.ok(Object.isFrozen(role.permissions));
  }
});

test('RB25 role permission counts match validated baseline', () => {
  const expected = {
    SUPER_ADMIN: 82,
    ADMIN: 74,
    CONTENT_MANAGER: 51,
    EDITOR: 28,
    MODERATOR: 17,
    USER: 0,
  };

  for (const role of ROLE_CATALOG) {
    assert.equal(
      role.permissions.length,
      expected[role.name],
    );
  }
});

test('RB26 Editor cannot publish About content', () => {
  assert.ok(
    permissions(ROLE.EDITOR).includes(P.ABOUT_UPDATE),
  );

  assert.ok(
    !permissions(ROLE.EDITOR).includes(P.ABOUT_PUBLISH),
  );
});

test('RB27 AI configuration is restricted to admin roles', () => {
  assert.ok(
    permissions(ROLE.SUPER_ADMIN).includes(P.AI_UPDATE),
  );

  assert.ok(
    permissions(ROLE.ADMIN).includes(P.AI_UPDATE),
  );

  for (const role of [
    ROLE.CONTENT_MANAGER,
    ROLE.EDITOR,
    ROLE.MODERATOR,
    ROLE.USER,
  ]) {
    assert.ok(!permissions(role).includes(P.AI_UPDATE));
  }
});

test('RB28 operational orders and enrollments are restricted', () => {
  for (const permission of [
    P.MARKETPLACE_ORDERS_MANAGE,
    P.MARKETPLACE_VENDORS_MANAGE,
    P.TRAINING_ENROLLMENTS_MANAGE,
  ]) {
    assert.ok(
      permissions(ROLE.SUPER_ADMIN).includes(permission),
    );

    assert.ok(
      permissions(ROLE.ADMIN).includes(permission),
    );

    for (const role of [
      ROLE.CONTENT_MANAGER,
      ROLE.EDITOR,
      ROLE.MODERATOR,
      ROLE.USER,
    ]) {
      assert.ok(!permissions(role).includes(permission));
    }
  }
});

test('RB29 audit access is restricted to admin roles', () => {
  assert.ok(
    permissions(ROLE.SUPER_ADMIN).includes(P.AUDIT_READ),
  );

  assert.ok(
    permissions(ROLE.ADMIN).includes(P.AUDIT_READ),
  );

  for (const role of [
    ROLE.CONTENT_MANAGER,
    ROLE.EDITOR,
    ROLE.MODERATOR,
    ROLE.USER,
  ]) {
    assert.ok(!permissions(role).includes(P.AUDIT_READ));
  }
});

test('RB30 module visibility changes are restricted', () => {
  assert.ok(
    permissions(ROLE.SUPER_ADMIN)
      .includes(P.MODULES_UPDATE),
  );

  assert.ok(
    permissions(ROLE.ADMIN).includes(P.MODULES_UPDATE),
  );

  for (const role of [
    ROLE.CONTENT_MANAGER,
    ROLE.EDITOR,
    ROLE.MODERATOR,
    ROLE.USER,
  ]) {
    assert.ok(
      !permissions(role).includes(P.MODULES_UPDATE),
    );
  }
});


test('RB31 exported authorization constants are frozen', () => {
  for (const value of [
    ROLE,
    P,
    PUBLIC_MODULES,
    CONTENT_MODULES,
  ]) {
    assert.ok(Object.isFrozen(value));
  }
});

test('RB32 authorization constants reject runtime mutation', () => {
  assert.equal(
    Reflect.set(ROLE, 'ADMIN', 'USER'),
    false,
  );

  assert.equal(
    Reflect.set(P, 'ADMIN_ACCESS', 'unknown.access'),
    false,
  );

  assert.equal(
    Reflect.set(PUBLIC_MODULES, '0', 'unknown'),
    false,
  );

  assert.equal(
    Reflect.set(CONTENT_MODULES, '0', 'unknown'),
    false,
  );

  assert.equal(ROLE.ADMIN, 'ADMIN');
  assert.equal(P.ADMIN_ACCESS, 'admin.access');
  assert.equal(PUBLIC_MODULES[0], 'news');
  assert.equal(CONTENT_MODULES[0], 'news');
});

test('RB33 ADMIN matches the exact permission allowlist', () => {
  const expected = [
    'about.publish',
    'about.read',
    'about.update',
    'admin.access',
    'ai_assistant.read',
    'ai_assistant.update',
    'ai_assistant.usage.read',
    'audit.read',
    'dashboard.read',
    'digital_services.archive',
    'digital_services.create',
    'digital_services.delete',
    'digital_services.publish',
    'digital_services.read',
    'digital_services.review',
    'digital_services.update',
    'entertainment.archive',
    'entertainment.create',
    'entertainment.delete',
    'entertainment.publish',
    'entertainment.read',
    'entertainment.review',
    'entertainment.update',
    'marketplace.archive',
    'marketplace.create',
    'marketplace.delete',
    'marketplace.orders.manage',
    'marketplace.orders.read',
    'marketplace.publish',
    'marketplace.read',
    'marketplace.review',
    'marketplace.update',
    'marketplace.vendors.manage',
    'marketplace.vendors.read',
    'media.create',
    'media.delete',
    'media.read',
    'media.update',
    'modules.read',
    'modules.update',
    'news.archive',
    'news.create',
    'news.delete',
    'news.publish',
    'news.read',
    'news.review',
    'news.update',
    'permissions.read',
    'promotion.archive',
    'promotion.create',
    'promotion.delete',
    'promotion.publish',
    'promotion.read',
    'promotion.review',
    'promotion.update',
    'roles.read',
    'settings.read',
    'sport.archive',
    'sport.create',
    'sport.delete',
    'sport.publish',
    'sport.read',
    'sport.review',
    'sport.update',
    'training.archive',
    'training.create',
    'training.delete',
    'training.enrollments.manage',
    'training.enrollments.read',
    'training.publish',
    'training.read',
    'training.review',
    'training.update',
    'users.read',
  ];

  assert.deepEqual(
    [...permissions(ROLE.ADMIN)].sort(),
    [...expected].sort(),
  );
});

test('RB34 all role mappings match the captured baseline', () => {
  const expected = [
    {
        "name":  "SUPER_ADMIN",
        "permissions":  [
                            "about.publish",
                            "about.read",
                            "about.update",
                            "admin.access",
                            "ai_assistant.knowledge.manage",
                            "ai_assistant.read",
                            "ai_assistant.update",
                            "ai_assistant.usage.read",
                            "audit.read",
                            "dashboard.read",
                            "digital_services.archive",
                            "digital_services.create",
                            "digital_services.delete",
                            "digital_services.publish",
                            "digital_services.read",
                            "digital_services.review",
                            "digital_services.update",
                            "entertainment.archive",
                            "entertainment.create",
                            "entertainment.delete",
                            "entertainment.publish",
                            "entertainment.read",
                            "entertainment.review",
                            "entertainment.update",
                            "marketplace.archive",
                            "marketplace.create",
                            "marketplace.delete",
                            "marketplace.orders.manage",
                            "marketplace.orders.read",
                            "marketplace.publish",
                            "marketplace.read",
                            "marketplace.review",
                            "marketplace.update",
                            "marketplace.vendors.manage",
                            "marketplace.vendors.read",
                            "media.create",
                            "media.delete",
                            "media.read",
                            "media.update",
                            "modules.read",
                            "modules.update",
                            "news.archive",
                            "news.create",
                            "news.delete",
                            "news.publish",
                            "news.read",
                            "news.review",
                            "news.update",
                            "permissions.manage",
                            "permissions.read",
                            "promotion.archive",
                            "promotion.create",
                            "promotion.delete",
                            "promotion.publish",
                            "promotion.read",
                            "promotion.review",
                            "promotion.update",
                            "roles.assign",
                            "roles.manage",
                            "roles.read",
                            "settings.read",
                            "settings.update",
                            "sport.archive",
                            "sport.create",
                            "sport.delete",
                            "sport.publish",
                            "sport.read",
                            "sport.review",
                            "sport.update",
                            "training.archive",
                            "training.create",
                            "training.delete",
                            "training.enrollments.manage",
                            "training.enrollments.read",
                            "training.publish",
                            "training.read",
                            "training.review",
                            "training.update",
                            "users.create",
                            "users.read",
                            "users.status.update",
                            "users.update"
                        ]
    },
    {
        "name":  "ADMIN",
        "permissions":  [
                            "about.publish",
                            "about.read",
                            "about.update",
                            "admin.access",
                            "ai_assistant.read",
                            "ai_assistant.update",
                            "ai_assistant.usage.read",
                            "audit.read",
                            "dashboard.read",
                            "digital_services.archive",
                            "digital_services.create",
                            "digital_services.delete",
                            "digital_services.publish",
                            "digital_services.read",
                            "digital_services.review",
                            "digital_services.update",
                            "entertainment.archive",
                            "entertainment.create",
                            "entertainment.delete",
                            "entertainment.publish",
                            "entertainment.read",
                            "entertainment.review",
                            "entertainment.update",
                            "marketplace.archive",
                            "marketplace.create",
                            "marketplace.delete",
                            "marketplace.orders.manage",
                            "marketplace.orders.read",
                            "marketplace.publish",
                            "marketplace.read",
                            "marketplace.review",
                            "marketplace.update",
                            "marketplace.vendors.manage",
                            "marketplace.vendors.read",
                            "media.create",
                            "media.delete",
                            "media.read",
                            "media.update",
                            "modules.read",
                            "modules.update",
                            "news.archive",
                            "news.create",
                            "news.delete",
                            "news.publish",
                            "news.read",
                            "news.review",
                            "news.update",
                            "permissions.read",
                            "promotion.archive",
                            "promotion.create",
                            "promotion.delete",
                            "promotion.publish",
                            "promotion.read",
                            "promotion.review",
                            "promotion.update",
                            "roles.read",
                            "settings.read",
                            "sport.archive",
                            "sport.create",
                            "sport.delete",
                            "sport.publish",
                            "sport.read",
                            "sport.review",
                            "sport.update",
                            "training.archive",
                            "training.create",
                            "training.delete",
                            "training.enrollments.manage",
                            "training.enrollments.read",
                            "training.publish",
                            "training.read",
                            "training.review",
                            "training.update",
                            "users.read"
                        ]
    },
    {
        "name":  "CONTENT_MANAGER",
        "permissions":  [
                            "about.publish",
                            "about.read",
                            "about.update",
                            "admin.access",
                            "dashboard.read",
                            "digital_services.archive",
                            "digital_services.create",
                            "digital_services.publish",
                            "digital_services.read",
                            "digital_services.review",
                            "digital_services.update",
                            "entertainment.archive",
                            "entertainment.create",
                            "entertainment.publish",
                            "entertainment.read",
                            "entertainment.review",
                            "entertainment.update",
                            "marketplace.archive",
                            "marketplace.create",
                            "marketplace.publish",
                            "marketplace.read",
                            "marketplace.review",
                            "marketplace.update",
                            "media.create",
                            "media.read",
                            "media.update",
                            "modules.read",
                            "news.archive",
                            "news.create",
                            "news.publish",
                            "news.read",
                            "news.review",
                            "news.update",
                            "promotion.archive",
                            "promotion.create",
                            "promotion.publish",
                            "promotion.read",
                            "promotion.review",
                            "promotion.update",
                            "sport.archive",
                            "sport.create",
                            "sport.publish",
                            "sport.read",
                            "sport.review",
                            "sport.update",
                            "training.archive",
                            "training.create",
                            "training.publish",
                            "training.read",
                            "training.review",
                            "training.update"
                        ]
    },
    {
        "name":  "EDITOR",
        "permissions":  [
                            "about.read",
                            "about.update",
                            "admin.access",
                            "dashboard.read",
                            "digital_services.create",
                            "digital_services.read",
                            "digital_services.update",
                            "entertainment.create",
                            "entertainment.read",
                            "entertainment.update",
                            "marketplace.create",
                            "marketplace.read",
                            "marketplace.update",
                            "media.create",
                            "media.read",
                            "media.update",
                            "news.create",
                            "news.read",
                            "news.update",
                            "promotion.create",
                            "promotion.read",
                            "promotion.update",
                            "sport.create",
                            "sport.read",
                            "sport.update",
                            "training.create",
                            "training.read",
                            "training.update"
                        ]
    },
    {
        "name":  "MODERATOR",
        "permissions":  [
                            "admin.access",
                            "dashboard.read",
                            "digital_services.read",
                            "digital_services.review",
                            "entertainment.read",
                            "entertainment.review",
                            "marketplace.read",
                            "marketplace.review",
                            "media.read",
                            "news.read",
                            "news.review",
                            "promotion.read",
                            "promotion.review",
                            "sport.read",
                            "sport.review",
                            "training.read",
                            "training.review"
                        ]
    },
    {
        "name":  "USER",
        "permissions":  [

                        ]
    }
];

  const actual = ROLE_CATALOG.map((role) => ({
    name: role.name,
    permissions: [...role.permissions].sort(),
  }));

  assert.deepEqual(actual, expected);

  assert.equal(
    actual.reduce(
      (sum, role) => sum + role.permissions.length,
      0,
    ),
    252,
  );
});
