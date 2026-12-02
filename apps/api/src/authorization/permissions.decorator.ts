import { SetMetadata } from '@nestjs/common';

import {
  SYSTEM_PERMISSION,
  isPermissionCode,
  type PermissionCode,
} from './permission-catalog.js';

export const PERMISSIONS_METADATA_KEY =
  'gize-tech:authorization:permissions';

export type PermissionMode = 'ALL' | 'ANY';

export interface PermissionRequirement {
  readonly mode: PermissionMode;
  readonly permissions: readonly PermissionCode[];
}

export function createPermissionRequirement(
  mode: PermissionMode,
  permissions: readonly PermissionCode[],
): PermissionRequirement {
  if (mode !== 'ALL' && mode !== 'ANY') {
    throw new TypeError(
      'Invalid permission requirement mode',
    );
  }

  if (
    !Array.isArray(permissions) ||
    permissions.length === 0
  ) {
    throw new TypeError(
      'At least one permission is required',
    );
  }

  const validated: PermissionCode[] = [];

  for (const permission of permissions) {
    if (!isPermissionCode(permission)) {
      throw new TypeError(
        'Invalid permission requirement',
      );
    }

    validated.push(permission);
  }

  const unique = [...new Set(validated)];

  return Object.freeze({
    mode,
    permissions: Object.freeze(unique),
  });
}

function definePermissionMetadata(
  requirement: PermissionRequirement,
): MethodDecorator & ClassDecorator {
  const metadata = SetMetadata(
    PERMISSIONS_METADATA_KEY,
    requirement,
  );

  return (
    target: object,
    propertyKey?: string | symbol,
    descriptor?: PropertyDescriptor,
  ) => {
    const metadataTarget =
      descriptor?.value ?? target;

    if (
      Reflect.hasOwnMetadata(
        PERMISSIONS_METADATA_KEY,
        metadataTarget,
      )
    ) {
      throw new TypeError(
        'Multiple permission decorators on one target are not allowed',
      );
    }

    if (descriptor && propertyKey !== undefined) {
      metadata(
        target,
        propertyKey,
        descriptor,
      );

      return;
    }

    metadata(target as Function);
  };
}

export function RequirePermissions(
  ...permissions: PermissionCode[]
): MethodDecorator & ClassDecorator {
  return definePermissionMetadata(
    createPermissionRequirement(
      'ALL',
      permissions,
    ),
  );
}

export function RequireAnyPermission(
  ...permissions: PermissionCode[]
): MethodDecorator & ClassDecorator {
  return definePermissionMetadata(
    createPermissionRequirement(
      'ANY',
      permissions,
    ),
  );
}

export function RequireAdminAccess():
  MethodDecorator & ClassDecorator {
  return RequirePermissions(
    SYSTEM_PERMISSION.ADMIN_ACCESS,
  );
}