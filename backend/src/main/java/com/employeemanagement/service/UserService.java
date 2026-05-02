package com.employeemanagement.service;

import com.employeemanagement.dto.UserDto;
import com.employeemanagement.entity.User;
import com.employeemanagement.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public List<UserDto.Response> getAllUsers() {
        return userRepository.findAll().stream().map(this::toResponse).toList();
    }

    public UserDto.Response getUserByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return toResponse(user);
    }

    public UserDto.Response toResponse(User user) {
        UserDto.Response resp = new UserDto.Response();
        resp.setId(user.getId());
        resp.setUsername(user.getUsername());
        resp.setEmail(user.getEmail());
        resp.setFullName(user.getFullName());
        resp.setPhone(user.getPhone());
        resp.setPosition(user.getPosition());
        resp.setRole(user.getRole().name());
        resp.setIsActive(user.getIsActive());
        resp.setCreatedAt(user.getCreatedAt());
        return resp;
    }
}
