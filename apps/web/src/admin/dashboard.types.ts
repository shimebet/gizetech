export interface DashboardUserStatistics {
  readonly total: number;
  readonly active: number;
  readonly inactive: number;
  readonly suspended: number;
}

export interface DashboardAdministratorStatistics {
  readonly activeAdministrators: number;
}

export interface DashboardAuthorizationStatistics {
  readonly roles?: number;
  readonly permissions?: number;
}

export interface DashboardNewsStatistics {
  readonly total: number;
  readonly draft: number;
  readonly review: number;
  readonly published: number;
  readonly archived: number;
  readonly categories: number;
}

export interface DashboardAuditStatistics {
  readonly total: number;
  readonly last24Hours: number;
  readonly last7Days: number;
}

export interface DashboardOverview {
  readonly generatedAt: string;
  readonly users?: DashboardUserStatistics;
  readonly administrators?: DashboardAdministratorStatistics;
  readonly authorization?: DashboardAuthorizationStatistics;
  readonly news?: DashboardNewsStatistics;
  readonly audit?: DashboardAuditStatistics;
}