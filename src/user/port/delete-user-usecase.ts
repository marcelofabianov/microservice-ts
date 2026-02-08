export interface DeleteUserUseCaseInput {
  id: string;
}

export interface DeleteUserUseCaseOutput {
  deleted: boolean;
  id: string;
}

export interface DeleteUserUseCasePort {
  Execute(input: DeleteUserUseCaseInput): Promise<DeleteUserUseCaseOutput>;
}
